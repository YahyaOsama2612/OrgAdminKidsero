// Small thumbnail for table cells
export default function ImageCell({ src }) {
  if (!src) return <span className="text-slate-300">–</span>;
  return (
    <img
      src={src}
      alt=""
      className="h-10 w-10 rounded-lg object-cover border border-slate-100"
    />
  );
}
