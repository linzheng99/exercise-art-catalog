import type { ComponentProps } from "react";
import { Dialog as RadixDialog } from "radix-ui";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

const Dialog = RadixDialog.Root;
const DialogClose = RadixDialog.Close;
const DialogTitle = RadixDialog.Title;
const DialogDescription = RadixDialog.Description;

function DialogContent({ className, children, ...props }: Omit<ComponentProps<typeof RadixDialog.Content>, "asChild">) {
  const reducedMotion = useReducedMotion();

  return (
    <RadixDialog.Portal>
      <RadixDialog.Overlay asChild>
        <motion.div
          className="detail-overlay"
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.16 }}
        />
      </RadixDialog.Overlay>
      <RadixDialog.Content asChild {...props}>
        <motion.div
          data-slot="dialog-content"
          className={cn("detail-dialog rounded-xl bg-popover text-popover-foreground outline-none", className)}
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

export { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle };
