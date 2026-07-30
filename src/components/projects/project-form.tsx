"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { projectSchema, type ProjectInput } from "@/lib/validations/project";
import { initialActionState, type ActionState } from "@/server/actions/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface ProjectFormProps {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  defaultValues?: Partial<ProjectInput>;
  submitLabel: string;
  pendingLabel: string;
  successMessage: string;
  onSuccess?: () => void;
}

export function ProjectForm({
  action,
  defaultValues,
  submitLabel,
  pendingLabel,
  successMessage,
  onSuccess,
}: ProjectFormProps) {
  const [isPending, startTransition] = React.useTransition();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ProjectInput>({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      name: defaultValues?.name ?? "",
      description: defaultValues?.description ?? "",
    },
  });

  function onSubmit(values: ProjectInput) {
    const formData = new FormData();
    formData.set("name", values.name);
    formData.set("description", values.description ?? "");

    startTransition(async () => {
      const result = await action(initialActionState, formData);

      if (result?.fieldErrors) {
        for (const [field, messages] of Object.entries(result.fieldErrors)) {
          if (messages?.[0]) {
            setError(field as keyof ProjectInput, { message: messages[0] });
          }
        }
        return;
      }
      if (result?.error) {
        toast.error(result.error);
        return;
      }
      if (result?.success) {
        toast.success(successMessage);
        onSuccess?.();
      }
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
      <div className="space-y-2">
        <Label htmlFor="name">Nombre</Label>
        <Input
          id="name"
          placeholder="Mi próximo gran proyecto"
          aria-invalid={!!errors.name}
          {...register("name")}
        />
        {errors.name && (
          <p className="text-sm text-destructive">{errors.name.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Descripción (opcional)</Label>
        <Textarea
          id="description"
          rows={3}
          placeholder="¿De qué se trata?"
          aria-invalid={!!errors.description}
          {...register("description")}
        />
        {errors.description && (
          <p className="text-sm text-destructive">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={isPending}>
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {isPending ? pendingLabel : submitLabel}
        </Button>
      </div>
    </form>
  );
}
