import { CategoryEditor } from "../CategoryEditor";

export default async function NewCategory({ searchParams }: { searchParams: Promise<{ parent?: string }> }) {
  const { parent } = await searchParams;
  return <CategoryEditor parent={parent} />;
}
