import { useParams } from "react-router-dom";
import AddPage from "@/components/AddPage";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useRecord } from "@/hooks/useRecord";
import { useOptions } from "@/hooks/useOptions";
import { onlyKeys, prepareImages, toFormValues } from "@/lib/payload";
import { API } from "@/config/api";

const KEYS = ["name", "grade", "classroom", "zoneId", "parentNum", "studentImage"];

const StudentAdd = () => {
  const { id } = useParams();
  const { record, isFetching } = useRecord("student", `${API}/students`, id);
  const { options: zones } = useOptions(`${API}/zones`);

  const fields = [
    { name: "name", label: "Student name", required: true },
    { name: "grade", label: "Grade", required: true },
    { name: "classroom", label: "Classroom", required: true },
    { name: "zoneId", label: "Zone", type: "select", required: true, options: zones },
    { name: "parentNum", label: "Parent phone", type: "tel", required: true },
    { name: "studentImage", label: "Photo", type: "file", accept: "image/jpeg,image/png", maxSizeMB: 5 },
  ];

  if (isFetching) return <LoadingSpinner />;

  return (
    <AddPage
      title="student"
      apiUrl={`${API}/students`}
      queryKey="students"
      fields={fields}
      initialData={toFormValues(record, { ids: ["zoneId"] })}
      transformPayload={(data) => prepareImages(onlyKeys(data, KEYS), ["studentImage"])}
      onSuccessAction={() => window.history.back()}
    />
  );
};

export default StudentAdd;
