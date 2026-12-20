// NEW FILE: apps/web/components/order/PhotoBox.tsx
// One photo box in the order form: empty → "+ Add photo", with a photo → preview + ✕
// Used by OrderForm.tsx (import PhotoBox from "./PhotoBox";)
//
// VS Code may show a yellow warning on <img> ("use next/image").
// Ignore it here: a preview of a file that isn't uploaded yet can't go through Next's image optimizer.

export default function PhotoBox({ name, hint, file, onPick, onRemove }: {
  name: string; hint: string; file?: File | null;
  onPick: (f: File) => void; onRemove: () => void;
}) {
  // a temporary browser link to the picked file, so we can show it before uploading
  const preview = file ? URL.createObjectURL(file) : null;

  return (
    <div className="rounded-2xl border border-stone-200 bg-white p-2.5">
      {preview ? (
        <div className="relative h-32 overflow-hidden rounded-xl">
          <img src={preview} alt={name} className="h-full w-full object-cover" />
          <button type="button" onClick={onRemove}
            className="absolute right-2 top-2 h-7 w-7 rounded-full bg-black/75 text-sm font-bold text-white">✕</button>
        </div>
      ) : (
        // a <label> around a hidden file input: clicking anywhere in the box opens the file picker
        <label className="flex h-32 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-stone-300 bg-[#fffcf9] text-sm text-stone-500 hover:border-black">
          <span className="text-3xl leading-none text-black">+</span>
          Add photo
          <input type="file" accept="image/jpeg,image/png" className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) onPick(f); }} />
        </label>
      )}
      <p className="mt-2 text-sm font-bold uppercase">{name}</p>
      <p className="text-xs text-stone-500">{file ? `✓ ${file.name}` : hint}</p>
    </div>
  );
}
