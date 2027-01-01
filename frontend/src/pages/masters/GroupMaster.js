import {
    createElement as h,
    useState,
    useEffect,
    useCallback
} from "react";

import {
    saveGroup,
    getAllGroups,
    getGroupById,
    updateGroup,
    deactivateGroup
} from "../../services/groupService.js";

import {
    getAllDepartments
} from "../../services/departmentService.js";

import {
    getAllRooms
} from "../../services/roomService.js";

import "./DepartmentMaster.css";

const initialForm = {
    groupName: "",
    departmentId: "",
    roomIds: [],
    description: "",
    active: true
};

function GroupMaster({ username }) {

    const [form, setForm] = useState(initialForm);
    const [departments, setDepartments] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [groups, setGroups] = useState([]);

    const [editingId, setEditingId] = useState(null);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [loadFailed, setLoadFailed] = useState(false);

    // Toast Notification

    const showMessage = (text, type) => {
        setMessage(text);
        setMessageType(type);
    };

    // Load Departments, Rooms and Groups

    const loadData = useCallback(async () => {

        setLoading(true);
        setLoadFailed(false);

        try {

            const [
                departmentData,
                roomData,
                groupData
            ] = await Promise.all([
                getAllDepartments(),
                getAllRooms(),
                getAllGroups()
            ]);

            setDepartments(departmentData);
            setRooms(roomData);
            setGroups(groupData);

        } catch (error) {

            setMessage(error.message);
            setMessageType("error");
            setLoadFailed(true);

        } finally {

            setLoading(false);
        }

    }, []);

    useEffect(() => {
        loadData();
    }, [loadData]);

    // Automatically Dismiss Notification

    useEffect(() => {

        if (!message) return;

        const timer = setTimeout(() => {
            setMessage("");
            setMessageType("");
        }, 4000);

        return () => clearTimeout(timer);

    }, [message, messageType]);

    // Filter Active Departments

    const activeDepartments = departments.filter(
        department => department.active
    );

    // Filter Rooms Based on Selected Department

    const availableRooms = rooms.filter(room => {

        const departmentId =
            room.departmentId ??
            room.department?.departmentId;

        return (
            String(departmentId) ===
            String(form.departmentId) &&
            room.active
        );
    });

    // Handle Form Input

    const handleChange = event => {

        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    // Handle Department Selection

    const handleDepartmentChange = event => {

        setForm(previous => ({
            ...previous,
            departmentId: event.target.value,
            roomIds: []
        }));
    };

    // Add Selected Room

    const handleRoomSelection = event => {

        const roomId = event.target.value;

        if (!roomId) return;

        setForm(previous => ({

            ...previous,

            roomIds: previous.roomIds.includes(roomId)
                ? previous.roomIds
                : [...previous.roomIds, roomId]

        }));
    };

    // Remove Selected Room

    const removeRoom = roomId => {

        setForm(previous => ({

            ...previous,

            roomIds: previous.roomIds.filter(
                id => id !== roomId
            )

        }));
    };

    // Reset Form

    const resetForm = () => {

        setForm(initialForm);
        setEditingId(null);
        setMessage("");
        setMessageType("");
    };

    // Save or Update Group

    const handleSubmit = async event => {

        event.preventDefault();

        setMessage("");

        if (
            !form.groupName.trim() ||
            !form.departmentId ||
            form.roomIds.length === 0
        ) {

            showMessage(
                "Please fill all mandatory fields.",
                "error"
            );

            return;
        }

        if (!username) {

            showMessage(
                "Logged-in user not found.",
                "error"
            );

            return;
        }

        const validDepartment = activeDepartments.some(
            department =>
                String(department.departmentId) ===
                String(form.departmentId)
        );

        const validRooms = form.roomIds.every(
            id => availableRooms.some(
                room => String(room.roomId) === id
            )
        );

        if (!validDepartment || !validRooms) {

            showMessage(
                "Select an active department and valid rooms.",
                "error"
            );

            return;
        }

        const request = {

            groupName: form.groupName.trim(),

            departmentId: Number(form.departmentId),

            roomIds: form.roomIds.map(Number),

            description: form.description.trim(),

            active: form.active,

            updatedBy: username
        };

        if (editingId === null) {
            request.createdBy = username;
        }

        setSaving(true);

        try {

            if (editingId !== null) {

                await updateGroup(editingId, request);

                showMessage(
                    "Group updated successfully.",
                    "success"
                );

            } else {

                await saveGroup(request);

                showMessage(
                    "Group saved successfully.",
                    "success"
                );
            }

            setForm(initialForm);
            setEditingId(null);

            await loadData();

        } catch (error) {

            showMessage(error.message, "error");

        } finally {

            setSaving(false);
        }
    };

    // Edit Group

    const handleEdit = async id => {

        try {

            const group = await getGroupById(id);

            setForm({

                groupName: group.groupName,

                departmentId: String(
                    group.departmentId ??
                    group.department?.departmentId ??
                    ""
                ),

                roomIds: (
                    group.roomIds ??
                    group.rooms?.map(room => room.roomId) ??
                    []
                ).map(String),

                description: group.description || "",

                active: group.active
            });

            setEditingId(id);
            setMessage("");

            document.getElementById("group-form")
                ?.scrollIntoView({
                    behavior: "smooth"
                });

        } catch (error) {

            showMessage(error.message, "error");
        }
    };

    // Deactivate Group

    const handleDelete = async id => {

        const confirmed = window.confirm(
            "Are you sure you want to deactivate this group?"
        );

        if (!confirmed) return;

        setSaving(true);

        try {

            await deactivateGroup(id);

            if (editingId === id) {
                resetForm();
            }

            showMessage(
                "Group deactivated successfully.",
                "success"
            );

            await loadData();

        } catch (error) {

            showMessage(error.message, "error");

        } finally {

            setSaving(false);
        }
    };

    // Get Department Name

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

    // Get Room Names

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

    // Search and Status Filter

    const filteredGroups = groups.filter(group => {

        const keyword = search.trim().toLowerCase();

        const matchesSearch = [

            group.groupName,
            group.description,
            getDepartmentName(group),
            getRoomNames(group)

        ].some(value =>
            String(value || "")
                .toLowerCase()
                .includes(keyword)
        );

        const matchesStatus =

            statusFilter === "all" ||

            (statusFilter === "active" &&
                group.active) ||

            (statusFilter === "inactive" &&
                !group.active);

        return matchesSearch && matchesStatus;
    });

    // Table Rows

    const tableRows = loading

        ? h("tr", null,
            h("td", {
                colSpan: 7,
                className: "empty-row"
            }, "Loading groups...")
        )

        : loadFailed

            ? h("tr", null,
                h("td", {
                    colSpan: 7,
                    className: "empty-row"
                }, "Unable to load groups.")
            )

            : filteredGroups.length === 0

                ? h("tr", null,
                    h("td", {
                        colSpan: 7,
                        className: "empty-row"
                    }, "No groups found.")
                )

                : filteredGroups.map((group, index) =>

                    h("tr", { key: group.groupId },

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
                        ),

                        h("td", null,

                            h("div", {
                                className:
                                    "department-row-actions"
                            },

                                h("button", {

                                    type: "button",

                                    className:
                                        "department-edit-btn",

                                    title: "Edit Group",

                                    disabled: saving,

                                    onClick: () =>
                                        handleEdit(group.groupId)

                                }, "✎"),

                                h("button", {

                                    type: "button",

                                    className:
                                        "department-delete-btn",

                                    disabled:
                                        !group.active || saving,

                                    onClick: () =>
                                        handleDelete(group.groupId)

                                }, "Deactivate")
                            )
                        )
                    )
                );

    return h("div", {
        className: "department-page department-master"
    },

        // Toast Notification

        message && h("div", {

            className: `department-toast ${messageType}`,

            role: messageType === "error"
                ? "alert"
                : "status"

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

                onClick: () => setMessage("")

            }, "×")
        ),

        // Breadcrumb

        h("div", {
            className: "department-breadcrumb"
        }, "Masters / Group Master"),

        // Page Heading

        h("h1", {
            className: "department-title"
        }, "Group Master"),

        // Add / Edit Group Form

        h("section", {

            className: "department-card",

            id: "group-form"

        },

            h("div", {
                className: "department-card-header"
            }, editingId !== null
                ? "Edit Group"
                : "Add Group"
            ),

            h("form", {

                className: "department-form",

                onSubmit: handleSubmit

            },

                h("div", {
                    className: "department-form-grid"
                },

                    // Group Name

                    h("div", {
                        className: "department-field"
                    },

                        h("label", {
                            htmlFor: "groupName"
                        }, "Group Name *"),

                        h("input", {

                            id: "groupName",

                            name: "groupName",

                            type: "text",

                            value: form.groupName,

                            placeholder: "Enter group name",

                            onChange: handleChange,

                            required: true,

                            maxLength: 255,

                            disabled: saving
                        })
                    ),

                    // Department Dropdown

                    h("div", {
                        className: "department-field"
                    },

                        h("label", {
                            htmlFor: "departmentId"
                        }, "Department *"),

                        h("select", {

                            id: "departmentId",

                            name: "departmentId",

                            value: form.departmentId,

                            onChange: handleDepartmentChange,

                            required: true,

                            disabled:
                                saving || loading || loadFailed

                        },

                            h("option", {
                                value: ""
                            }, "Select Department"),

                            activeDepartments.map(department =>

                                h("option", {

                                    key: department.departmentId,

                                    value: String(
                                        department.departmentId
                                    )

                                }, department.departmentName)
                            )
                        )
                    ),

                    // Room Dropdown

                    h("div", {
                        className: "department-field full-width"
                    },

                        h("label", {
                            htmlFor: "roomSelection"
                        }, "Select Rooms *"),

                        h("select", {

                            id: "roomSelection",

                            value: "",

                            onChange: handleRoomSelection,

                            disabled:
                                !form.departmentId ||
                                saving ||
                                loading ||
                                loadFailed

                        },

                            h("option", {
                                value: ""
                            }, "Select Room"),

                            availableRooms

                                .filter(room =>
                                    !form.roomIds.includes(
                                        String(room.roomId)
                                    )
                                )

                                .map(room =>

                                    h("option", {

                                        key: room.roomId,

                                        value: String(room.roomId)

                                    }, room.roomName)
                                )
                        ),

                        // Selected Rooms

                        h("div", {
                            className: "group-selected-rooms"
                        },

                            form.roomIds.map(id => {

                                const room = rooms.find(
                                    item =>
                                        String(item.roomId) === id
                                );

                                return h("span", {

                                    key: id,

                                    className: "group-room-chip"

                                },

                                    room?.roomName || `Room ${id}`,

                                    h("button", {

                                        type: "button",

                                        disabled: saving,

                                        "aria-label":
                                            `Remove room ${id}`,

                                        onClick: () => removeRoom(id)

                                    }, "×")
                                );
                            })
                        )
                    ),

                    // Description

                    h("div", {
                        className: "department-field full-width"
                    },

                        h("label", {
                            htmlFor: "description"
                        }, "Description"),

                        h("textarea", {

                            id: "description",

                            name: "description",

                            value: form.description,

                            placeholder: "Enter description",

                            onChange: handleChange,

                            rows: 3,

                            maxLength: 255,

                            disabled: saving
                        })
                    ),

                    // Status

                    h("div", {
                        className: "department-field full-width"
                    },

                        h("span", {
                            className: "department-status-label"
                        }, "Status *"),

                        h("div", {
                            className: "department-status-options"
                        },

                            h("button", {

                                type: "button",

                                className: form.active

                                    ? "department-status-option active selected"

                                    : "department-status-option active",

                                disabled: saving,

                                "aria-pressed": form.active,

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

                                disabled: saving,

                                "aria-pressed": !form.active,

                                onClick: () => setForm(previous => ({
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

                        disabled: saving,

                        onClick: resetForm

                    }, editingId !== null ? "Cancel" : "Reset"),

                    h("button", {

                        type: "submit",

                        className: "department-save-btn",

                        disabled: saving || loading || loadFailed

                    }, saving

                        ? "Saving..."

                        : editingId !== null

                            ? "Update Group"

                            : "Save Group"
                    )
                )
            )
        ),

        // Group List

        h("section", {
            className: "department-card"
        },

            h("div", {
                className: "department-card-header"
            }, "Group List"),

            // Search and Filter

            h("div", {
                className: "department-toolbar"
            },

                h("input", {

                    type: "search",

                    className: "department-search",

                    placeholder: "Search groups...",

                    value: search,

                    onChange: event =>
                        setSearch(event.target.value)
                }),

                h("select", {

                    value: statusFilter,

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

            // Group Table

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

                `Showing ${filteredGroups.length} of ${
                    groups.length
                } groups`
            )
        )
    );
}

export default GroupMaster;