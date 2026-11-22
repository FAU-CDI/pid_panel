import { Outlet } from "react-router-dom";
import Breadcrumbs from "./Breadcrumbs";

function MainLayout() {
    return (
        <>
            <Breadcrumbs />
            <Outlet />
        </>
    );
}

export default MainLayout;