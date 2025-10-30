import {redirect} from "@/i18n/navigation";

export default function ProfilePage() {
    redirect({
        href: "/dashboard/profile/account",
        locale: "en"
    })
}
