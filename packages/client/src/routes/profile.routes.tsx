import PersistLogin from "@/components/persist-login.component";
import ProfilePage from "@/pages/profile/index.page";
import NotFoundPage from "@/pages/error/NotFound";
import { type RouteObject } from "react-router-dom";

export const profileRoutes: RouteObject[] = [
    {
        element: <PersistLogin />,
        children: [
            {
                index: true,
                element: (
                    <NotFoundPage
                        embedded
                        title="Profile not specified"
                        message="Provide a user handle in the URL (for example, /profile/username) to view a profile."
                    />
                )
            },
            { path: ':userHandle', element: <ProfilePage /> },
            { path: '*', element: <NotFoundPage embedded /> },
        ]
    }
]
