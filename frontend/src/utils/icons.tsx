import {
  Briefcase,
  Car,
  Dumbbell,
  Gamepad2,
  GraduationCap,
  Heart,
  Home,
  Plane,
  ShoppingBag,
  Sparkles,
  Tag,
  Utensils,
  Wallet,
} from "lucide-react";

export const CATEGORY_ICONS = [
  { key: "home", label: "Casa", Icon: Home },
  { key: "car", label: "Carro", Icon: Car },
  { key: "dumbbell", label: "Treino", Icon: Dumbbell },
  { key: "gamepad", label: "Entretenimento", Icon: Gamepad2 },
  { key: "utensils", label: "Alimentação", Icon: Utensils },
  { key: "shopping-bag", label: "Compras", Icon: ShoppingBag },
  { key: "heart", label: "Saúde", Icon: Heart },
  { key: "briefcase", label: "Trabalho", Icon: Briefcase },
  { key: "graduation-cap", label: "Estudos", Icon: GraduationCap },
  { key: "plane", label: "Viagem", Icon: Plane },
  { key: "sparkles", label: "Reserva", Icon: Sparkles },
  { key: "tag", label: "Outro", Icon: Tag },
] as const;

export function CategoryIcon({
  iconKey,
  className = "w-4 h-4",
}: {
  iconKey?: string;
  className?: string;
}) {
  const found = CATEGORY_ICONS.find((item) => item.key === iconKey);
  const IconComp = found ? found.Icon : Wallet;
  return <IconComp className={className} />;
}
