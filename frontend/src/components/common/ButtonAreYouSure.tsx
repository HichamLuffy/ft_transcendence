import React, { useState } from "react";
import Button, { type ButtonProps } from "./Button";
import Modal from "./Modal";

interface ButtonAreYouSureProps extends Omit<ButtonProps, "onClick"> {
  title?: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void | Promise<void>;
}

function ButtonAreYouSure({
  children,
  title = "Are you sure?",
  description,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = "danger",
  onClick,
  ...buttonProps
}: ButtonAreYouSureProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleConfirm = async (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!onClick) {
      setOpen(false);
      return;
    }

    try {
      setLoading(true);
      await onClick(e);
      setOpen(false);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        {...buttonProps}
        variant={variant}
        onClick={(e) => {
          e.preventDefault();
          setOpen(true);
        }}
      >
        {children}
      </Button>

      <Modal
        open={open}
        onClose={() => !loading && setOpen(false)}
        className="max-w-md w-full"
      >
        <div className="space-y-4">
          <div>
            <h3 className="text-lg font-semibold leading-none tracking-tight">
              {title}
            </h3>
            <p className="text-sm text-muted-foreground mt-2">
              {description}
            </p>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              disabled={loading}
              onClick={() => setOpen(false)}
            >
              {cancelText}
            </Button>
            <Button
              type="button"
              variant={"danger"}
              disabled={loading}
              onClick={handleConfirm}
            >
              {loading ? "Confirming..." : confirmText}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}

export default ButtonAreYouSure;