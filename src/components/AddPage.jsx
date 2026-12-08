import { useEffect, useState, useRef } from "react";
import { Controller, useForm } from "react-hook-form";
import { usePost } from "@/hooks/usePost";
import { useUpdate } from "@/hooks/useUpdate";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Loader2, Save, Check, ChevronsUpDown } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { cn } from "@/lib/utils";
import { useT } from "@/store/useLangStore";

// Searchable single select (shadcn Popover + Command)
function ComboboxField({ fieldItem, value, onChange, hasError, open, setOpen }) {
  const t = useT();
  const stringVal = value != null ? String(value) : "";
  const [searchVal, setSearchVal] = useState("");
  const filteredOptions = searchVal.trim()
    ? fieldItem.options?.filter((o) =>
        t(o.label).toLowerCase().includes(searchVal.toLowerCase()),
      )
    : fieldItem.options;
  return (
    <Popover
      open={open}
      onOpenChange={(isOpen) => {
        setOpen(isOpen);
        if (!isOpen) setSearchVal("");
      }}
    >
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          className={cn(
            "w-full justify-between font-normal text-left h-10 bg-white border-input",
            hasError ? "border-destructive text-destructive" : "",
          )}
        >
          {(stringVal &&
            fieldItem.options?.find(
              (option) => String(option.value) === stringVal,
            )?.label) ||
            `${t("Select")} ${t(fieldItem.label)}...`}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-[var(--radix-popover-trigger-width)] p-0 PopoverContent"
        align="start"
      >
        <Command shouldFilter={false}>
          <CommandInput
            placeholder={`${t("Search")} ${t(fieldItem.label)}...`}
            value={searchVal}
            onValueChange={setSearchVal}
          />
          <CommandList>
            <CommandEmpty>{t("No results found")}</CommandEmpty>
            <CommandGroup>
              {filteredOptions?.map((option) => (
                <CommandItem
                  key={option.value}
                  value={String(option.value)}
                  onSelect={() => {
                    const selectedValue = String(option.value);
                    onChange(selectedValue);
                    if (fieldItem.onChange) {
                      fieldItem.onChange(selectedValue);
                    }
                    setOpen(false);
                    setSearchVal("");
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      stringVal === String(option.value)
                        ? "opacity-100"
                        : "opacity-0",
                    )}
                  />
                  {t(option.label)}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

const AddPage = ({
  title,
  apiUrl,
  queryKey,
  method,
  fields = [],
  initialData,
  onSuccessAction,
  children,
  transformPayload,
  bypassIdInEdit = false,
  customSubmit, // optional: async (payloadToSend, rawFormData) => result.
  // When provided, this runs instead of the default single PUT/POST — use it
  // when saving requires more than one API call (e.g. updating several
  // related rows that each need their own request).
}) => {
  const t = useT();
  const isEdit = method === "PUT" || !!initialData?.id;
  const formMethods = useForm({
    defaultValues: initialData || {},
  });
  const {
    control,
    handleSubmit,
    register,
    reset,
    formState: { errors },
  } = formMethods;
  const postMutation = usePost(apiUrl, "post", queryKey);
  const updateMutation = useUpdate(apiUrl, queryKey);
  const [isCustomSubmitting, setIsCustomSubmitting] = useState(false);

  const [openCombobox, setOpenCombobox] = useState({});

  // استخدام useRef للاحتفاظ بهوية الـ fields دون التسبب في إعادة تشغيل الـ useEffect
  const fieldsRef = useRef(fields);
  useEffect(() => {
    fieldsRef.current = fields;
  }, [fields]);

  const toBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result);
      reader.onerror = (error) => reject(error);
    });

  // تحويل initialData إلى نص JSON لمراقبة التغيير الحقيقي في البيانات فقط وليس الـ Reference
  const initialDataString = JSON.stringify(initialData);

  useEffect(() => {
    if (initialData) {
      const formattedData = { ...initialData };

      // استخدام fieldsRef.current لتجنب وضع fields في التبعيات
      fieldsRef.current.forEach((field) => {
        if (field.type === "date" && initialData[field.name]) {
          try {
            formattedData[field.name] = new Date(initialData[field.name])
              .toISOString()
              .split("T")[0];
          } catch (e) {
            console.error("Error formatting date:", e);
          }
        }
      });

      // عمل reset فقط عندما تتغير البيانات القادمة فعلياً من الـ API
      reset(formattedData, { keepDirtyValues: true });
    }
  }, [initialDataString, reset]); // ✅ الآن التبعية مستقرة تماماً ولن تسبب Loop

  const onSubmit = async (data) => {
    const payloadToSend = transformPayload ? transformPayload(data) : data;

    if (customSubmit) {
      setIsCustomSubmitting(true);
      try {
        const res = await customSubmit(payloadToSend, data);
        onSuccessAction?.(res);
      } catch (err) {
        console.error("customSubmit failed:", err);
      } finally {
        setIsCustomSubmitting(false);
      }
      return;
    }

    if (isEdit) {
      // 💡 إذا كانت الخاصية true نرسل الرابط الأصلي صافي، وإلا نتركه null ليقوم الهوك بدمج الـ id تلقائياً
      const customUrl = bypassIdInEdit ? apiUrl : null;

      updateMutation.mutate(
        {
          id: initialData?.id || data?.id,
          payload: payloadToSend,
          customUrl: customUrl, // 👈 نمرر الرابط المخصص هنا للهوك
        },
        {
          onSuccess: (res) => {
            onSuccessAction?.(res);
          },
        },
      );
    } else {
      postMutation.mutate(payloadToSend, {
        onSuccess: (res) => {
          onSuccessAction?.(res);
        },
      });
    }
  };
  // `requiredOnCreate`: required when adding, optional when editing (passwords, images)
  const isRequired = (f) => !!(f.required || (f.requiredOnCreate && !isEdit));

  const isLoading =
    postMutation.isPending || updateMutation.isPending || isCustomSubmitting;

  return (
    <Card className="mx-auto shadow-lg border-none">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold tracking-tight text-capitalize">
          {isEdit ? `${t("Edit")} ${t(title)}` : `${t("Add")} ${t(title)}`}
        </CardTitle>
        <CardDescription>{t("Fields marked * are required")}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {fields.map((fieldItem) => (
              <div key={fieldItem.name} className="space-y-2">
                <Label htmlFor={fieldItem.name}>
                  {t(fieldItem.label)}{" "}
                  {isRequired(fieldItem) && (
                    <span className="text-destructive">*</span>
                  )}
                </Label>

                {fieldItem.type === "select" ||
                fieldItem.type === "combobox" ? (
                  <Controller
                    name={fieldItem.name}
                    control={control}
                    defaultValue={initialData?.[fieldItem.name] || ""}
                    rules={{ required: isRequired(fieldItem) }}
                    render={({ field: { onChange: formOnChange, value } }) => (
                      <ComboboxField
                        fieldItem={fieldItem}
                        value={value}
                        onChange={formOnChange}
                        hasError={!!errors[fieldItem.name]}
                        open={openCombobox[fieldItem.name] || false}
                        setOpen={(isOpen) =>
                          setOpenCombobox((prev) => ({
                            ...prev,
                            [fieldItem.name]: isOpen,
                          }))
                        }
                      />
                    )}
                  />
                ) : fieldItem.type === "multi-select" ? (
                  <Controller
                    name={fieldItem.name}
                    control={control}
                    defaultValue={initialData?.[fieldItem.name] || []}
                    rules={{ required: isRequired(fieldItem) }}
                    render={({
                      field: { onChange: formOnChange, value = [] },
                    }) => {
                      const safeValue = Array.isArray(value) ? value : [];
                      const handleToggleOption = (optionValue) => {
                        const stringValue = String(optionValue);
                        let updatedValue = [];

                        if (safeValue.includes(stringValue)) {
                          updatedValue = safeValue.filter(
                            (v) => v !== stringValue,
                          );
                        } else {
                          updatedValue = [...safeValue, stringValue];
                        }

                        formOnChange(updatedValue);
                        if (fieldItem.onChange) {
                          fieldItem.onChange(updatedValue);
                        }
                      };

                      return (
                        <div className="space-y-2">
                          <Select onValueChange={handleToggleOption} value="">
                            <SelectTrigger
                              className={
                                errors[fieldItem.name]
                                  ? "border-destructive w-full"
                                  : "w-full"
                              }
                            >
                              <SelectValue
                                placeholder={`${t("Select")} ${t(fieldItem.label)}...`}
                              />
                            </SelectTrigger>
                            <SelectContent>
                              {fieldItem.options?.map((option) => {
                                const isSelected = safeValue.includes(
                                  String(option.value),
                                );
                                return (
                                  <SelectItem
                                    key={option.value}
                                    value={String(option.value)}
                                    className={
                                      isSelected
                                        ? "bg-accent text-accent-foreground font-medium"
                                        : ""
                                    }
                                  >
                                    <div className="flex items-center gap-2">
                                      <input
                                        type="checkbox"
                                        checked={isSelected}
                                        readOnly
                                        className="rounded border-gray-300 text-primary focus:ring-primary h-3 w-3"
                                      />
                                      {t(option.label)}
                                    </div>
                                  </SelectItem>
                                );
                              })}
                            </SelectContent>
                          </Select>

                          {safeValue.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 p-2 border rounded-md bg-muted/30">
                              {safeValue.map((val) => {
                                const option = fieldItem.options?.find(
                                  (o) => String(o.value) === String(val),
                                );
                                return (
                                  <span
                                    key={val}
                                    className="inline-flex items-center gap-1 bg-primary text-primary-foreground text-xs font-medium px-2 py-1 rounded-sm shadow-sm"
                                  >
                                    {option ? t(option.label) : val}
                                    <button
                                      type="button"
                                      onClick={() => {
                                        const filtered = safeValue.filter(
                                          (v) => v !== val,
                                        );
                                        formOnChange(filtered);
                                        if (fieldItem.onChange)
                                          fieldItem.onChange(filtered);
                                      }}
                                      className="hover:bg-primary-foreground/20 rounded-full w-3 h-3 inline-flex items-center justify-center text-[10px] font-bold"
                                    >
                                      ×
                                    </button>
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    }}
                  />
                ) : fieldItem.type === "file" ? (
                  <Controller
                    name={fieldItem.name}
                    control={control}
                    rules={{ required: isRequired(fieldItem) }}
                    render={({ field: { onChange: formOnChange, value } }) => (
                      <div className="space-y-3">
                        <Input
                          type="file"
                          accept={fieldItem.accept || "image/*"}
                          onChange={async (e) => {
                            const file = e.target.files[0];
                            const allowed = fieldItem.accept?.split(",");
                            if (file && allowed && !allowed.includes(file.type)) {
                              toast.error(t("Use a JPG or PNG image."));
                              e.target.value = "";
                              return;
                            }
                            if (
                              file &&
                              fieldItem.maxSizeMB &&
                              file.size > fieldItem.maxSizeMB * 1024 * 1024
                            ) {
                              toast.error(t("Image must be {{size}} MB or smaller.", { size: fieldItem.maxSizeMB }));
                              e.target.value = "";
                              return;
                            }
                            if (file) {
                              const base64 = await toBase64(file);
                              formOnChange(base64);
                              if (fieldItem.onChange)
                                fieldItem.onChange(base64);
                            }
                          }}
                          className={
                            errors[fieldItem.name] ? "border-destructive" : ""
                          }
                        />
                        {value && (
                          <div className="relative w-32 h-32 border rounded-lg overflow-hidden bg-gray-50">
                            <img
                              src={value}
                              alt="Preview"
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute top-0 right-0 bg-primary text-white text-[10px] px-2 py-1">
                              {t("Current image")}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  />
                ) : fieldItem.type === "switch" ? (
                  <Controller
                    name={fieldItem.name}
                    control={control}
                    defaultValue={false}
                    render={({ field: { onChange: formOnChange, value } }) => (
                      <Switch
                        checked={!!value}
                        onCheckedChange={(checked) => {
                          formOnChange(checked);
                          if (fieldItem.onChange) fieldItem.onChange(checked);
                        }}
                      />
                    )}
                  />
                ) : fieldItem.type === "textarea" ? (
                  <Textarea
                    id={fieldItem.name}
                    rows={fieldItem.rows || 3}
                    placeholder={t(fieldItem.placeholder)}
                    dir={fieldItem.dir}
                    {...register(fieldItem.name, {
                      required: isRequired(fieldItem),
                    })}
                    className={
                      errors[fieldItem.name] ? "border-destructive" : ""
                    }
                  />
                ) : (
                  <Input
                    id={fieldItem.name}
                    dir={fieldItem.dir}
                    step={fieldItem.type === "number" ? "any" : undefined}
                    autoComplete="off"
                    type={fieldItem.type || "text"}
                    {...register(fieldItem.name, {
                      required: isRequired(fieldItem),
                      valueAsNumber: fieldItem.type === "number",
                      onChange: (e) => {
                        if (fieldItem.onChange) {
                          fieldItem.onChange(e.target.value);
                        }
                      },
                    })}
                    className={
                      errors[fieldItem.name] ? "border-destructive" : ""
                    }
                  />
                )}

                {errors[fieldItem.name] && (
                  <p className="text-destructive text-xs">{t("This field is required")}</p>
                )}
              </div>
            ))}
            {children && (
              <div className="col-span-full">
                {typeof children === "function"
                  ? children(formMethods)
                  : children}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-4 pt-4 border-t">
            <Button
              type="submit"
              disabled={isLoading}
              className="w-full md:w-32"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> {t("Saving")}
                </>
              ) : (
                <>
                  <Save className="mr-2 h-4 w-4" /> {t(isEdit ? "Update" : "Save")}
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export default AddPage;
