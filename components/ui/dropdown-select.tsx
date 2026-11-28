"use client";

import * as React from "react";
import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Desplegable con el estilo del sitio. Reemplaza al <select> nativo, que en
 * cada dispositivo se ve distinto (el menú gris de iOS/macOS, la ruedita de
 * Android, etc.). Radix se encarga del teclado, foco, lectores de pantalla,
 * touch y de reposicionar el menú si no entra en pantalla.
 */

export type DropdownOption<T extends string> = {
  value: T;
  label: string;
  /** Contador opcional que se muestra como badge a la derecha (ej. cantidad de productos). */
  count?: number;
};

type Props<T extends string> = {
  value: T;
  onValueChange: (value: T) => void;
  options: DropdownOption<T>[];
  /** Ícono a la izquierda del valor (opcional). */
  icon?: React.ReactNode;
  /** Texto fijo antes del valor dentro del trigger, ej. "Ordenar por:". */
  prefix?: string;
  "aria-label"?: string;
  className?: string;
  /** Alineación del menú respecto del trigger. */
  align?: "start" | "center" | "end";
};

export function DropdownSelect<T extends string>({
  value,
  onValueChange,
  options,
  icon,
  prefix,
  className,
  align = "start",
  ...rest
}: Props<T>) {
  const selected = options.find((o) => o.value === value);

  return (
    <SelectPrimitive.Root value={value} onValueChange={(v) => onValueChange(v as T)}>
      <SelectPrimitive.Trigger
        aria-label={rest["aria-label"]}
        className={cn(
          "group inline-flex w-full min-w-0 items-center gap-2.5 rounded-xl border-2 border-brand-border bg-white px-4 py-3 text-left text-sm font-semibold text-brand-text-primary shadow-sm transition-colors",
          "hover:border-sky-reflection/40 focus:outline-none focus-visible:border-sky-reflection data-[state=open]:border-sky-reflection",
          className
        )}
      >
        {icon && <span className="flex-shrink-0 text-brand-text-tertiary">{icon}</span>}
        {prefix && <span className="flex-shrink-0 font-normal text-brand-text-secondary">{prefix}</span>}
        <span className="min-w-0 flex-1 truncate">
          <SelectPrimitive.Value>
            {selected?.label}
            {selected?.count !== undefined && (
              <span className="ml-1.5 font-normal text-brand-text-tertiary">({selected.count})</span>
            )}
          </SelectPrimitive.Value>
        </span>
        <SelectPrimitive.Icon asChild>
          <ChevronDown className="h-4 w-4 flex-shrink-0 text-brand-text-tertiary transition-transform duration-200 group-data-[state=open]:rotate-180" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>

      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          align={align}
          sideOffset={6}
          collisionPadding={12}
          className={cn(
            "z-[60] max-h-[min(var(--radix-select-content-available-height),360px)] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-xl border border-brand-border bg-white shadow-xl",
            "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95"
          )}
        >
          <SelectPrimitive.Viewport className="p-1.5">
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                className={cn(
                  "relative flex cursor-pointer select-none items-center gap-3 rounded-lg py-2.5 pl-9 pr-3 text-sm font-medium text-brand-text-primary outline-none transition-colors",
                  "data-[highlighted]:bg-brand-bg-secondary data-[state=checked]:bg-sky-reflection-50 data-[state=checked]:font-bold data-[state=checked]:text-sky-reflection-600"
                )}
              >
                <SelectPrimitive.ItemIndicator className="absolute left-3 inline-flex items-center">
                  <Check className="h-4 w-4" />
                </SelectPrimitive.ItemIndicator>
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                {option.count !== undefined && (
                  <span className="ml-auto rounded-full bg-brand-bg-secondary px-2 py-0.5 text-xs font-semibold text-brand-text-secondary">
                    {option.count}
                  </span>
                )}
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
