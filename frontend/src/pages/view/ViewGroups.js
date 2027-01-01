import {
    createElement as h,
    useState,
    useEffect
} from "react";

import {
    getAllGroups
} from "../../services/groupService.js";

import {
    getAllDepartments
} from "../../services/departmentService.js";

import {
    getAllRooms
} from "../../services/roomService.js";

import "../masters/DepartmentMaster.css";

function ViewGroups() {

    const [groups, setGroups] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [rooms, setRooms] = useState([]);

    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [loadFailed, setLoadFailed] = useState(false);

    // Load Groups

    useEffect(() => {

        let cancelled = false;

        const loadGroups = async () => {

            try {

                const [
                    groupData,
                    departmentData,
                    roomData
                ] = await Promise.all([

                    getAllGroups(),
                    getAllDepartments(),
                    getAllRooms()

                ]);

                if (!cancelled) {

                    setGroups(groupData);
                    setDepartments(departmentData);
                    setRooms(roomData);
                }

            } catch (error) {

                if (!cancelled) {

                    setMessage(error.message);
                    setLoadFailed(true);
                }

            } finally {

                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadGroups();

        return () => {
            cancelled = true;
        };

    }, []);

    // Close Toast Automatically

    useEffect(() => {

        if (!message) return;

        const timer = setTimeout(() => {
            setMessage("");
        }, 4000);

        return () => clearTimeout(timer);

    }, [message]);

    // Department Name

    const getDepartmentName = group => {

        const id =
            group.departmentId ??
            group.department?.departmentId;

        return (

            group.department?.departmentName ??

            departments.find(
                department =>
                    String(department.departmentId) ===
                    String(id)
            )?.departmentName ??

            "-"
        );
    };

    // Room Names

    const getRoomNames = group => {

        const ids =
            group.roomIds ??
            group.rooms?.map(room => room.roomId) ??
            [];

        return ids.map(id =>

            rooms.find(
                room => String(room.roomId) === String(id)
            )?.roomName ??

            group.rooms?.find(
                room => String(room.roomId) === String(id)
            )?.roomName ??

            `Room ${id}`

        ).join(", ") || "-";
    };

    // Table Rows

    const tableRows = loading

        ? h("tr", null,

            h("td", {

                colSpan: 6,

                className: "empty-row"

            }, "Loading groups...")
        )

        : loadFailed

            ? h("tr", null,

                h("td", {

                    colSpan: 6,

                    className: "empty-row"

                }, "Unable to load groups.")
            )

            : groups.length === 0

                ? h("tr", null,

                    h("td", {

                        colSpan: 6,

                        className: "empty-row"

                    }, "No groups found.")
                )

                : groups.map((group, index) =>

                    h("tr", {
                        key: group.groupId
                    },

                        h("td", null, index + 1),

                        h("td", null, group.groupName),

                        h("td", null,
                            getDepartmentName(group)
                        ),

                        h("td", null,
                            getRoomNames(group)
                        ),

                        h("td", null,
                            group.description || "-"
                        ),

                        h("td", null,

                            h("span", {

                                className: group.active

                                    ? "department-status active"

                                    : "department-status inactive"

                            }, group.active
                                ? "Active"
                                : "Inactive"
                            )
                        )
                    )
                );

    return h("div", {
        className: "department-page department-master"
    },

        // Error Toast

        message && h("div", {

            className: "department-toast error",

            role: "alert"

        },

            h("span", {
                className: "department-toast-icon"
            }, "!"),

            h("div", {
                className: "department-toast-content"
            },

                h("strong", null, "Error"),

                h("div", null, message)
            ),

            h("button", {

                type: "button",

                className: "department-toast-close",

                "aria-label": "Close notification",

                onClick: () => setMessage("")

            }, "×")
        ),

        // Breadcrumb

        h("div", {
            className: "department-breadcrumb"
        }, "View Pages / View Groups"),

        // Page Heading

        h("h1", {
            className: "department-title"
        }, "View Groups"),

        // Group List

        h("section", {
            className: "department-card"
        },

            h("div", {
                className: "department-card-header"
            }, "Group List"),

            h("div", {
                className: "department-table-wrapper"
            },

                h("table", {
                    className: "department-table"
                },

                    h("thead", null,

                        h("tr", null,

                            [

                                "S.No.",
                                "Group Name",
                                "Department",
                                "Rooms",
                                "Description",
                                "Status"

                            ].map(header =>

                                h("th", {
                                    key: header
                                }, header)
                            )
                        )
                    ),

                    h("tbody", null, tableRows)
                )
            ),

            !loading && !loadFailed && h("div", {

                className: "department-table-footer"

            }, `Showing ${groups.length} groups`)
        )
    );
}

export default ViewGroups;