import {createElement as h,useState,useEffect,useCallback} from "react";
import {saveRoom,getAllRooms,getRoomById,updateRoom,deactivateRoom} from "../../services/roomService.js";
import {getAllDepartments} from "../../services/departmentService.js";
import "./DepartmentMaster.css";

const initialForm = {
    departmentId: "",
    roomCode: "",
    roomName: "",
    description: "",
    active: true
};

function RoomMaster({ username }) {
    const [form, setForm] = useState(initialForm);
    const [rooms, setRooms] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [editingId, setEditingId] = useState(null);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [loadFailed, setLoadFailed] = useState(false);
    const [saving, setSaving] = useState(false);
    const [notice, setNotice] = useState(null);

    // Load Rooms and Departments

    const loadData = useCallback(async () => {

        setLoading(true);
        setLoadFailed(false);

        try {
            console.log("Loading rooms and departments...");
            const [roomData, departmentData] =
                await Promise.all([
                    getAllRooms(),
                    getAllDepartments()
                ]);
                console.log("Room Data:", roomData);
                console.log("Department Data:", departmentData);

            if (!Array.isArray(roomData) ||
                !Array.isArray(departmentData)) {

                throw new Error("Invalid data received");
            }

            setRooms(roomData);
            setDepartments(departmentData);

        } catch (error) {
            console.error("Load data error:", error);
            setLoadFailed(true);

            setNotice({
                type: "error",
                message: error.message
            });

        } finally {
            setLoading(false);
        }

    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    // Automatically Close Toast

    useEffect(() => {

        if (!notice) return;

        const timer = setTimeout(() => {
            setNotice(null);
        }, 4000);

        return () => clearTimeout(timer);

    }, [notice]);

    // Handle Input

    const handleChange = event => {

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
    };

    // Save or Update Room

    const handleSubmit = async event => {

        event.preventDefault();
    
        if (!form.departmentId ||
            !form.roomCode.trim() ||
            !form.roomName.trim()) {
    
            setNotice({
                type: "error",
                message: "Please fill all mandatory fields."
            });
    
            return;
        }
    
        setSaving(true);
    
        try {
    
            if (!username) {
                throw new Error("Logged-in user not found.");
            }
    
            const request = {
                departmentId: Number(form.departmentId),
                roomCode: form.roomCode.trim().toUpperCase(),
                roomName: form.roomName.trim(),
                description: form.description.trim(),
                active: form.active,
                updatedBy: username
            };
    
            if (editingId === null) {
                request.createdBy = username;
            }
    
            console.log("Room Request:", request);
    
            if (editingId !== null) {
    
                await updateRoom(editingId, request);
    
                setNotice({
                    type: "success",
                    message: "Room updated successfully."
                });
    
            } else {
    
                await saveRoom(request);
    
                setNotice({
                    type: "success",
                    message: "Room saved successfully."
                });
            }
    
            resetForm();
            await loadData();
    
        } catch (error) {
    
            console.error("Room save/update error:", error);
    
            setNotice({
                type: "error",
                message: error.message
            });
    
        } finally {
    
            setSaving(false);
        }
    };

    // Edit Room

    const handleEdit = async id => {

        try {

            const room = await getRoomById(id);

            setForm({
                departmentId: String(
                    room.department.departmentId
                ),
                roomCode: room.roomCode,
                roomName: room.roomName,
                description: room.description || "",
                active: room.active
            });

            setEditingId(id);

            document.getElementById("room-form")
                ?.scrollIntoView({
                    behavior: "smooth"
                });

        } catch (error) {

            setNotice({
                type: "error",
                message: error.message
            });
        }
    };

    // Deactivate Room

    const handleDelete = async id => {

        if (!window.confirm(
            "Are you sure you want to deactivate this room?"
        )) {
            return;
        }

        setSaving(true);

        try {

            await deactivateRoom(id);

            if (editingId === id) {
                resetForm();
            }

            setNotice({
                type: "success",
                message: "Room deactivated successfully."
            });

            await loadData();

        } catch (error) {

            setNotice({
                type: "error",
                message: error.message
            });

        } finally {
            setSaving(false);
        }
    };

    // Search and Filter

    const filteredRooms = rooms.filter(room => {

        const keyword = search.trim().toLowerCase();

        const matchesSearch = [
            room.roomCode,
            room.roomName,
            room.description,
            room.department?.departmentName,
            room.department?.departmentCode
        ].some(value =>
            (value || "").toLowerCase().includes(keyword)
        );

        const matchesStatus =
            statusFilter === "all" ||
            (statusFilter === "active" && room.active) ||
            (statusFilter === "inactive" && !room.active);

        return matchesSearch && matchesStatus;
    });

    // Reusable Input Field

    const renderField = (
        label, name, placeholder, multiline = false
    ) =>

        h("div", {
            className: multiline
                ? "department-field full-width"
                : "department-field"
        },

            h("label", {
                htmlFor: name
            }, label),

            h(multiline ? "textarea" : "input", {
                id: name,
                name: name,
                value: form[name],
                placeholder: placeholder,
                onChange: handleChange,
                required: !multiline,
                maxLength: 255,
                ...(multiline
                    ? { rows: 3 }
                    : { type: "text" })
            })
        );

    // Room Table Rows

    const tableRows = loading

        ? h("tr", null,
            h("td", {
                colSpan: 7,
                className: "empty-row"
            }, "Loading rooms...")
        )

        : loadFailed

            ? h("tr", null,
                h("td", {
                    colSpan: 7,
                    className: "empty-row"
                }, "Unable to load rooms.")
            )

            : filteredRooms.length === 0

                ? h("tr", null,
                    h("td", {
                        colSpan: 7,
                        className: "empty-row"
                    }, "No rooms found.")
                )

                : filteredRooms.map((room, index) =>

                    h("tr", {
                        key: room.roomId
                    },

                        h("td", null, index + 1),

                        h("td", null,
                            room.department?.departmentName
                        ),

                        h("td", null, room.roomCode),

                        h("td", null, room.roomName),

                        h("td", null,
                            room.description || "-"
                        ),

                        h("td", null,

                            h("span", {
                                className: room.active
                                    ? "department-status active"
                                    : "department-status inactive"
                            },

                                room.active
                                    ? "Active"
                                    : "Inactive"
                            )
                        ),

                        h("td", null,

                            h("div", {
                                className: "department-row-actions"
                            },

                                h("button", {
                                    type: "button",
                                    className: "department-edit-btn",
                                    title: "Edit Room",
                                    "aria-label": "Edit room",
                                    disabled: saving,
                                    onClick: () =>
                                        handleEdit(room.roomId)
                                }, "✎"),

                                h("button", {
                                    type: "button",
                                    className: "department-delete-btn",
                                    disabled: !room.active || saving,
                                    onClick: () =>
                                        handleDelete(room.roomId)
                                }, "Deactivate")
                            )
                        )
                    )
                );

    return h("div", {
        className: "department-page department-master"
    },

        // Toast Notification

        notice && h("div", {
            className: `department-toast ${notice.type}`,
            role: notice.type === "error" ? "alert" : "status"
        },

            h("span", {
                className: "department-toast-icon"
            }, notice.type === "success" ? "✓" : "!"),

            h("div", {
                className: "department-toast-content"
            },

                h("strong", null,
                    notice.type === "success"
                        ? "Success" : "Error"),

                h("div", null, notice.message)
            ),

            h("button", {
                type: "button",
                className: "department-toast-close",
                "aria-label": "Close notification",
                onClick: () => setNotice(null)
            }, "×")
        ),

        // Page Heading

        h("div", {
            className: "department-breadcrumb"
        }, "Masters / Room Master"),

        h("h1", {
            className: "department-title"
        }, "Room Master"),

        // Add / Edit Room

        h("section", {
            className: "department-card",
            id: "room-form"
        },

            h("div", {
                className: "department-card-header"
            }, editingId !== null ? "Edit Room" : "Add Room"),

            h("form", {
                className: "department-form",
                onSubmit: handleSubmit,
                noValidate: true
            },

                h("div", {
                    className: "department-form-grid"
                },

                    // Department Dropdown

                    h("div", {
                        className: "department-field full-width"
                    },

                        h("label", {
                            htmlFor: "departmentId"
                        }, "Department *"),

                        h("select", {
                            id: "departmentId",
                            name: "departmentId",
                            value: form.departmentId,
                            onChange: handleChange,
                            required: true
                        },

                            h("option", {
                                value: ""
                            }, "Select Department"),

                            departments.filter(department =>
                                department.active ||
                                String(department.departmentId) ===
                                    form.departmentId
                            ).map(department =>

                                h("option", {
                                    key: department.departmentId,
                                    value: department.departmentId
                                },
                                    `${department.departmentCode} - ` +
                                    department.departmentName +
                                    (department.active ? "" : " (Inactive)")
                                )
                            )
                        )
                    ),

                    renderField(
                        "Room Code *",
                        "roomCode",
                        "Enter room code"
                    ),

                    renderField(
                        "Room Name *",
                        "roomName",
                        "Enter room name"
                    ),

                    renderField(
                        "Description",
                        "description",
                        "Enter description",
                        true
                    ),

                    // Active / Inactive Selection

                    h("div", {
                        className: "department-field full-width"
                    },

                        h("span", {
                            className: "department-status-label"
                        }, "Status *"),

                        h("div", {
                            className: "department-status-options",
                            role: "group",
                            "aria-label": "Room status"
                        },

                            h("button", {
                                type: "button",
                                className: form.active
                                    ? "department-status-option active selected"
                                    : "department-status-option active",
                                "aria-pressed": form.active,
                                disabled: saving,
                                onClick: () =>
                                    setForm(previous => ({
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
                                onClick: () =>
                                    setForm(previous => ({
                                        ...previous,
                                        active: false
                                    }))
                            }, "Inactive")
                        )
                    )
                ),

                // Form Buttons

                h("div", {
                    className: "department-form-actions"
                },

                    h("button", {
                        type: "button",
                        className: "department-reset-btn",
                        onClick: resetForm,
                        disabled: saving
                    }, editingId !== null ? "Cancel" : "Reset"),

                    h("button", {
                        type: "submit",
                        className: "department-save-btn",
                        disabled: saving
                    },

                        saving
                            ? "Saving..."
                            : editingId !== null
                                ? "Update Room"
                                : "Save Room"
                    )
                )
            )
        ),

        // Room List

        h("section", {
            className: "department-card"
        },

            h("div", {
                className: "department-card-header"
            }, "Room List"),

            // Search and Filter

            h("div", {
                className: "department-toolbar"
            },

                h("input", {
                    type: "search",
                    className: "department-search",
                    placeholder: "Search rooms...",
                    value: search,
                    "aria-label": "Search rooms",
                    onChange: event =>
                        setSearch(event.target.value)
                }),

                h("select", {
                    value: statusFilter,
                    "aria-label": "Filter by status",
                    onChange: event =>
                        setStatusFilter(event.target.value)
                },

                    h("option", {
                        value: "all"
                    }, "All Status"),

                    h("option", {
                        value: "active"
                    }, "Active"),

                    h("option", {
                        value: "inactive"
                    }, "Inactive")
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

            // Room Table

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
                                "Department",
                                "Room Code",
                                "Room Name",
                                "Description",
                                "Status",
                                "Actions"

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
            },

                `Showing ${filteredRooms.length} of ${rooms.length} rooms`
            )
        )
    );
}

export default RoomMaster;