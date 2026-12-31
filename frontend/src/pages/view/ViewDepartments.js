import {
    createElement as h,
    useState,
    useEffect
} from "react";

import {
    getAllDepartments
} from "../../services/departmentService.js";

import "../masters/DepartmentMaster.css";

function ViewDepartments() {

    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [message, setMessage] = useState("");
    const [loadFailed, setLoadFailed] = useState(false);

    // Load Departments

    useEffect(() => {

        let cancelled = false;

        const loadDepartments = async () => {

            try {

                const data = await getAllDepartments();

                if (!cancelled) {
                    setDepartments(data);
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

        loadDepartments();

        return () => {
            cancelled = true;
        };

    }, []);

    // Close Toast Notification Automatically

    useEffect(() => {

        if (!message) {
            return;
        }

        const timer = setTimeout(() => {
            setMessage("");
        }, 4000);

        return () => clearTimeout(timer);

    }, [message]);

    // Department Table Rows

    const tableRows = loading

        ? h("tr", null,
            h("td", {
                colSpan: 5,
                className: "empty-row"
            }, "Loading departments...")
        )

        : loadFailed

            ? h("tr", null,
                h("td", {
                    colSpan: 5,
                    className: "empty-row"
                }, "Unable to load departments.")
            )

            : departments.length === 0

                ? h("tr", null,
                    h("td", {
                        colSpan: 5,
                        className: "empty-row"
                    }, "No departments found.")
                )

                : departments.map((department, index) =>

                    h("tr", {
                        key: department.departmentId
                    },

                        h("td", null, index + 1),

                        h("td", null,
                            department.departmentCode
                        ),

                        h("td", null,
                            department.departmentName
                        ),

                        h("td", null,
                            department.description || "-"
                        ),

                        h("td", null,

                            h("span", {
                                className: department.active
                                    ? "department-status active"
                                    : "department-status inactive"
                            },

                                department.active
                                    ? "Active"
                                    : "Inactive"
                            )
                        )
                    )
                );

    return h("div", {
        className: "department-page department-master"
    },

        // Error Toast Notification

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
        }, "View Pages / View Departments"),

        // Page Heading

        h("h1", {
            className: "department-title"
        }, "View Departments"),

        // Department List

        h("section", {
            className: "department-card"
        },

            h("div", {
                className: "department-card-header"
            }, "Department List"),

            // Department Table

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
                                "Department Code",
                                "Department Name",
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

            // Table Footer

            !loading && !loadFailed && h("div", {
                className: "department-table-footer"
            },

                `Showing ${departments.length} departments`
            )
        )
    );
}

export default ViewDepartments;