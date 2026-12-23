import { CategoryEditor } from "../CategoryEditor";

export default async function EditCategory({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CategoryEditor id={id} />;
}
