export type Material = {
  id: string;
  materialCode: string;
  materialName: string;
  type: "MATERIAL" | "PURITY" | "COLOR" | "GOLD_AGE";
  description: string;
  active: boolean;
};
