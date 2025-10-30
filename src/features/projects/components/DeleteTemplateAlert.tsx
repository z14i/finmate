import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle
} from "@/components/ui/alert-dialog";
import {Button} from "@/components/ui/button";
import {useTranslations} from "next-intl";
import {TemplateInstanceType} from "@/features/projects/types";

interface DeleteTemplateAlertProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    template: TemplateInstanceType | null;
    onConfirm: () => Promise<void>;
    isDeleting: boolean;
}

export function DeleteTemplateAlert({
                                        open,
                                        onOpenChange,
                                        template,
                                        onConfirm,
                                        isDeleting
                                    }: DeleteTemplateAlertProps) {
    const t = useTranslations('client.templates-library');

    const handleCancel = () => {
        if (!isDeleting) {
            onOpenChange(false);
        }
    };

    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle className="text-start">
                        {t("confirmTitle")}
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-start">
                        {t("confirmDescription", { name: template?.name || '' })}
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter className="rtl:space-x-reverse">
                    <AlertDialogCancel
                        disabled={isDeleting}
                        onClick={handleCancel}
                    >
                        {t("cancel")}
                    </AlertDialogCancel>
                    <Button
                        onClick={onConfirm}
                        disabled={isDeleting}
                        className="bg-red-600 hover:bg-red-700"
                    >
                        {isDeleting ? t("deleting") : t("deleteTemplate")}
                    </Button>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}