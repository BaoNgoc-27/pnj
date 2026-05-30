export type ChildCategory = {
  id: string;
  categoryCode: string;
  categoryName: string;
  active: boolean;
};

export type Category = {
  id: string;
  categoryCode: string;
  categoryName: string;
  description: string;
  active: boolean;
  parentId: string | null;
  parentName: string | null;
  children: ChildCategory[];
  createdAt: string;
  updatedAt: string;
};
