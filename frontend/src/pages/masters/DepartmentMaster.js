import {createElement as h,useState,useEffect,useCallback} from "react";
import {saveDepartment,getAllDepartments,getDepartmentById,updateDepartment,deactivateDepartment} from "../../services/departmentService.js";
import "./DepartmentMaster.css";

const initialForm = {
    departmentCode: "",
    departmentName: "",
    description: "",
    active: true
};

function DepartmentMaster({ username }) {
    const [form, setForm] = useState(initialForm);
    const [departments, setDepartments] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Load Departments
    const loadDepartments = useCallback(async () => {
        setLoading(true);

        try {
            const data = await getAllDepartments();
            setDepartments(data);
        } catch (error) {
            setMessage(error.message);
            setMessageType("error");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadDepartments();
    }, [loadDepartments]);

// Automatically dismiss toast notifications

    useEffect(() => {

        if (!message) {
            return;
        }
    
        const timer = setTimeout(() => {
            setMessage("");
            setMessageType("");
        }, 4000);
    
        return () => clearTimeout(timer);
    
    }, [message, messageType]);

    // Handle Form Input
    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    // Reset Form
    const resetForm = () => {
        setForm(initialForm);
        setEditingId(null);
        setMessage("");
    };

    // Save or Update Department
    const handleSubmit = async (event) => {
        event.preventDefault();
    
        setMessage("");
    
        const request = {
            departmentCode: form.departmentCode.trim().toUpperCase(),
            departmentName: form.departmentName.trim(),
            description: form.description.trim(),
            active: form.active,
            updatedBy: username
        };
    
        if (!request.departmentCode || !request.departmentName) {
            setMessage("Please fill all mandatory fields.");
            setMessageType("error");
            return;
        }
    
        if (!username) {
            setMessage("Logged-in user not found.");
            setMessageType("error");
            return;
        }
    
        if (editingId === null) {
            request.createdBy = username;
        }
    
        setSaving(true);
    
        try {
            if (editingId !== null) {
    
                await updateDepartment(editingId, request);
                setMessage("Department updated successfully.");
    
            } else {
    
                await saveDepartment(request);
                setMessage("Department saved successfully.");
            }
    
            setMessageType("success");
            setForm(initialForm);
            setEditingId(null);
    
            await loadDepartments();
    
        } catch (error) {
    
            setMessage(error.message);
            setMessageType("error");
    
        } finally {
    
            setSaving(false);
        }
    };

    // Edit Department
    const handleEdit = async (id) => {
        try {
            const department = await getDepartmentById(id);

            setForm({
                departmentCode: department.departmentCode,
                departmentName: department.departmentName,
                description: department.description || "",
                active: department.active
            });

            setEditingId(id);
            setMessage("");

            document.getElementById("department-form")
                ?.scrollIntoView({ behavior: "smooth" });

        } catch (error) {
            setMessage(error.message);
            setMessageType("error");
        }
    };

    // Delete Department
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to deactivate this department?"
        );

        if (!confirmed) return;

        try {
            await deactivateDepartment(id);

            if (editingId === id) {
                resetForm();
            }

            setMessage("Department deactivated successfully.");
            setMessageType("success");

            await loadDepartments();

        } catch (error) {
            setMessage(error.message);
            setMessageType("error");
        }
    };

    // Search and Filter
    const filteredDepartments = departments.filter(department => {
        const keyword = search.trim().toLowerCase();

        const matchesSearch =
            department.departmentCode.toLowerCase().includes(keyword) ||
            department.departmentName.toLowerCase().includes(keyword) ||
            (department.description || "").toLowerCase().includes(keyword);

        const matchesStatus =
            statusFilter === "all" ||
            (statusFilter === "active" && department.active) ||
            (statusFilter === "inactive" && !department.active);

        return matchesSearch && matchesStatus;
    });

    // Reusable Form Input
    const renderField = (label, name, placeholder, multiline = false) =>
        h("div", {
                className: multiline
                    ? "department-field full-width"
                    : "department-field"
            },

            h("label", { htmlFor: name },
                label,
                !multiline && h("span", {
                    className: "required-star"
                }, " *")
            ),

            h(multiline ? "textarea" : "input", {
                id: name,
                name: name,
                value: form[name],
                placeholder: placeholder,
                onChange: handleChange,
                required: !multiline,
                maxLength: 255,
                ...(multiline ? { rows: 3 } : { type: "text" })
            })
        );

    // Department Table Rows
    const tableRows = loading
        ? h("tr", null,
            h("td", {
                colSpan: 6,
                className: "empty-row"
            }, "Loading departments...")
        )
        : filteredDepartments.length === 0
            ? h("tr", null,
                h("td", {
                    colSpan: 6,
                    className: "empty-row"
                }, "No departments found.")
            )
            : filteredDepartments.map((department, index) =>
                h("tr", { key: department.departmentId },

                    h("td", null, index + 1),

                    h("td", null, department.departmentCode),

                    h("td", null, department.departmentName),

                    h("td", null, department.description || "-"),

                    h("td", null,
                        h("span", {
                            className: department.active
                                ? "department-status active"
                                : "department-status inactive"
                        }, department.active ? "Active" : "Inactive")
                    ),

                    h("td", null,
                        h("div", {
                            className: "department-row-actions"
                        },

                            h("button", {
                                type: "button",
                                className: "department-edit-btn",
                                title: "Edit Department",
                                "aria-label": "Edit department",
                                disabled: saving,
                                onClick: () => handleEdit(
                                    department.departmentId
                                )
                            }, "✎"),

                            h("button", {
                                type: "button",
                                className: "department-delete-btn",
                                disabled: !department.active || saving,
                                onClick: () => handleDelete(
                                    department.departmentId
                                )
                            }, "Deactivate")
                        )
                    )
                )
            );

    return h("div", { className: "department-page department-master" },

        // Toast Notification

message && h("div", {
    className: `department-toast ${messageType}`,
    role: messageType === "error" ? "alert" : "status"
},

    h("span", {
        className: "department-toast-icon"
    }, messageType === "success" ? "✓" : "!"),

    h("div", {
        className: "department-toast-content"
    },

        h("strong", null,
            messageType === "success"
                ? "Success"
                : "Error"
        ),

        h("div", null, message)
    ),

    h("button", {
        type: "button",
        className: "department-toast-close",
        "aria-label": "Close notification",
        onClick: () => {
            setMessage("");
            setMessageType("");
        }
    }, "×")
),

        h("div", {
            className: "department-breadcrumb"
        }, "Masters / Department Master"),

        h("h1", {
            className: "department-title"
        }, "Department Master"),

        // ADD / EDIT FORM
        h("section", {
            className: "department-card",
            id: "department-form"
        },

            h("div", {
                className: "department-card-header"
            }, editingId !== null
                ? "Edit Department"
                : "Add Department"
            ),

            h("form", {
                className: "department-form",
                onSubmit: handleSubmit
            },

                h("div", {
                    className: "department-form-grid"
                },

                    renderField(
                        "Department Code",
                        "departmentCode",
                        "Enter department code"
                    ),

                    renderField(
                        "Department Name",
                        "departmentName",
                        "Enter department name"
                    ),

                    renderField(
                        "Description",
                        "description",
                        "Enter description",
                        true
                    ),

                    // Department Status
                    
                    h("div", {
                        className: "department-field full-width"
                    },
                    
                        h("span", {
                            className: "department-status-label"
                        }, "Status *"),
                    
                        h("div", {
                            className: "department-status-options",
                            role: "group",
                            "aria-label": "Department status"
                        },
                    
                            h("button", {
                                type: "button",
                    
                                className: form.active
                                    ? "department-status-option active selected"
                                    : "department-status-option active",
                    
                                "aria-pressed": form.active,
                                disabled: saving,
                    
                                onClick: () => setForm(previous => ({
                                    ...previous,
                                    active: true
                                }))
                    
                            }, "Active"),
                    
                            h("button", {
                                type: "button",
                    
                                className: !form.active
                                    ? "department-status-option inactive selected"
                                    : "department-status-option inactive",
                    
                                "aria-pressed": !form.active,
                                disabled: saving,
                    
                                onClick: () => setForm(previous => ({
                                    ...previous,
                                    active: false
                                }))
                    
                            }, "Inactive")
                        )
                    )
                ),

                // message && h("div", {
                //     className: `department-message ${messageType}`,
                //     role: "status"
                // }, message),

                h("div", {
                    className: "department-form-actions"
                },

                    h("button", {
                        type: "button",
                        className: "department-reset-btn",
                        disabled: saving,
                        onClick: resetForm
                    }, editingId !== null ? "Cancel" : "Reset"),

                    h("button", {
                        type: "submit",
                        className: "department-save-btn",
                        disabled: saving
                    }, saving
                        ? "Saving..."
                        : editingId !== null
                            ? "Update Department"
                            : "Save Department"
                    )
                )
            )
        ),

        // DEPARTMENT LIST
        h("section", {
            className: "department-card"
        },

            h("div", {
                className: "department-card-header"
            }, "Department List"),

            // Search and Filter
            h("div", {
                className: "department-toolbar"
            },

                h("input", {
                    type: "search",
                    className: "department-search",
                    placeholder: "Search departments...",
                    value: search,
                    "aria-label": "Search departments",
                    onChange: event => setSearch(event.target.value)
                }),

                h("select", {
                    value: statusFilter,
                    "aria-label": "Filter by status",
                    onChange: event => setStatusFilter(event.target.value)
                },

                    h("option", { value: "all" }, "All Status"),
                    h("option", { value: "active" }, "Active"),
                    h("option", { value: "inactive" }, "Inactive")
                ),

                h("button", {
                    type: "button",
                    className: "department-reset-btn",
                    onClick: () => {
                        setSearch("");
                        setStatusFilter("all");
                    }
                }, "Clear")
            ),

            // Table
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
                                "Status",
                                "Actions"
                            ].map(header =>
                                h("th", { key: header }, header)
                            )
                        )
                    ),

                    h("tbody", null, tableRows)
                )
            ),

            h("div", {
                className: "department-table-footer"
            }, `Showing ${filteredDepartments.length} of ${
                departments.length
            } departments`)
        )
    );
}

export default DepartmentMaster;