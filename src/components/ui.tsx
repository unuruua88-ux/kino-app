import { LoaderCircle } from "lucide-react";

export const Loading = () => (
  <div role="status" aria-label="Ачаалж байна" className="flex justify-center py-24 text-muted">
    <LoaderCircle className="animate-spin" />
  </div>
);

export const Message = ({ title, text }: { title: string; text?: string }) => (
  <div className="px-4 py-24 text-center">
    <h2 className="text-xl font-bold">{title}</h2>
    {text && <p className="mt-2 text-muted">{text}</p>}
  </div>
);

export const LoadError = () => (
  <Message title="Мэдээлэл уншиж чадсангүй" text="Интернэт холболт болон Firestore rules-ээ шалгана уу." />
);
