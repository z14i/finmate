import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {Button} from "@/components/ui/button";
import {Input} from "@/components/ui/input";
import {Label} from "@/components/ui/label";
import {useTranslations} from "next-intl";
import {TemplateInstanceType} from "@/features/projects/types";
import {useState, useEffect} from "react";

interface EditTemplateDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    template: TemplateInstanceType | null;
    onSave: (templateId: number, newName: string) => Promise<void>;
    isUpdating: boolean;
}

export function EditTemplateDialog({
                                       open,
                                       onOpenChange,
                                       template,
                                       onSave,
                                       isUpdating
                                   }: EditTemplateDialogProps) {
    const t = useTranslations('client.templates-library');
    const [editedName, setEditedName] = useState('');

    // Update the edited name when template changes or dialog opens
    useEffect(() => {
        if (template && open) {
            setEditedName(template.name);
        }
    }, [template, open]);

    const handleSave = async () => {
        if (template && editedName.trim()) {
            await onSave(template.id, editedName.trim());
        }
    };

    const handleCancel = () => {
        if (!isUpdating) {
            setEditedName('');
            onOpenChange(false);
        }
    };

    const handleOpenChange = (newOpen: boolean) => {
        if (!isUpdating) {
            if (!newOpen) {
                setEditedName('');
            }
            onOpenChange(newOpen);
        }
    };

    return (
        <Dialog open={open} onOpenChange={handleOpenChange}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>{t("editTemplate")}</DialogTitle>
                    <DialogDescription>
                        {t("editTemplateDescription")}
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                        <Label htmlFor="name" className="text-start">
                            {t("name")}
                        </Label>
                        <Input
                            id="name"
                            value={editedName}
                            onChange={(e) => setEditedName(e.target.value)}
                            className="col-span-3"
                            placeholder={t("enterTemplateName")}
                            disabled={isUpdating}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && editedName.trim() && !isUpdating) {
                                    void handleSave();
                                }
                            }}
                        />
                </div>
                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={handleCancel}
                        disabled={isUpdating}
                    >
                        {t("cancel")}
                    </Button>
                    <Button
                        type="submit"
                        onClick={handleSave}
                        disabled={isUpdating || !editedName.trim()}
                    >
                        {isUpdating ? t("updating") : t("saveChanges")}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}