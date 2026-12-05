import {
  IconBus,
  IconCalendarEvent,
  IconFileText,
  IconPlus,
  IconSchool,
  IconSettings,
  IconUsers,
  type Icon,
} from "@tabler/icons-react"

export interface DashboardNavItem {
  title: string
  mobileTitle: string
  url: string
  icon: Icon
  isPrimary?: boolean
  isNew?: boolean
}

export function getDashboardNavigation({
  isTeacher,
  isSuperuser,
}: {
  isTeacher: boolean
  isSuperuser: boolean
}): { primary: DashboardNavItem[]; overflow: DashboardNavItem[] } {
  if (isTeacher) {
    return {
      primary: [
        { title: "Igazolások", mobileTitle: "Igazolások", url: "#igazolasok", icon: IconFileText },
        { title: "Diákok", mobileTitle: "Diákok", url: "#students", icon: IconUsers },
        { title: "Naptár", mobileTitle: "Naptár", url: "#naptar", icon: IconCalendarEvent },
      ],
      overflow: isSuperuser
        ? [
            { title: "Közlekedés", mobileTitle: "Közlekedés", url: "#kozlekedes", icon: IconBus },
            { title: "Adminisztráció", mobileTitle: "Admin", url: "#adminisztracio", icon: IconSettings },
          ]
        : [],
    }
  }

  return {
    primary: [
      { title: "Új igazolás", mobileTitle: "Új igazolás", url: "#new", icon: IconPlus, isPrimary: true },
      { title: "Igazolások", mobileTitle: "Igazolás", url: "#igazolasok", icon: IconFileText },
      { title: "Mulasztások", mobileTitle: "Mulasztás", url: "#mulasztasok", icon: IconSchool, isNew: true },
      { title: "Naptár", mobileTitle: "Naptár", url: "#naptar", icon: IconCalendarEvent },
    ],
    overflow: isSuperuser
      ? [{ title: "Adminisztráció", mobileTitle: "Admin", url: "#adminisztracio", icon: IconSettings }]
      : [],
  }
}
