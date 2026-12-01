import type { ComponentProps } from "react";
import { Dialog as RadixDialog } from "radix-ui";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

const Dialog = RadixDialog.Root;
const DialogClose = RadixDialog.Close;
const DialogTitle = RadixDialog.Title;
const DialogDescription = RadixDialog.Description;
const DialogTrigger = RadixDialog.Trigger;

function DialogContent({ className, children, ...props }: Omit<ComponentProps<typeof RadixDialog.Content>, "asChild">) {
  const reducedMotion = useReducedMotion();

  return (
    <RadixDialog.Portal>
      <RadixDialog.Overlay asChild>
        <motion.div
          className="fixed inset-0 z-20 bg-[rgb(13_10_15/69%)]"
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.16 }}
        />
      </RadixDialog.Overlay>
      <RadixDialog.Content asChild {...props}>
        <motion.div
          data-slot="dialog-content"
          className={cn(
            "fixed inset-0 z-21 m-auto grid h-max max-h-[calc(100dvh-24px)] w-[calc(100%-24px)] grid-rows-[auto_minmax(0,1fr)] overflow-hidden rounded-xl border border-border bg-background text-foreground shadow-[0_24px_80px_rgb(8_5_10/35%)] outline-none tablet:max-h-[calc(100dvh-48px)] tablet:w-[min(100%-48px,1110px)]",
            className,
          )}
          initial={reducedMotion ? false : { opacity: 0, scale: 0.985 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.16 }}
        >
          {children}
        </motion.div>
      </RadixDialog.Content>
    </RadixDialog.Portal>
  );
}

export { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger };
