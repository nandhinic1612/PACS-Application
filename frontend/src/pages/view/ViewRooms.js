import { createElement as h, useState, useEffect } from "react";
import { getAllRooms } from "../../services/roomService.js";
import "../masters/DepartmentMaster.css";

function ViewRooms() {

    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        const loadRooms = async () => {

            try {

                const data = await getAllRooms();

                if (!Array.isArray(data)) {
                    throw new Error("Invalid room data received");
                }

                setRooms(data);

            } catch (error) {

                console.error("Error loading rooms:", error);
                setError(error.message);

            } finally {

                setLoading(false);
            }
        };

        loadRooms();

    }, []);

    const headers = [
        "S.No.",
        "Department",
        "Room Code",
        "Room Name",
        "Description",
        "Status"
    ];

    const tableRows = loading

        ? h("tr", null,
            h("td", {
                colSpan: headers.length,
                className: "empty-row"
            }, "Loading rooms...")
        )

        : error

            ? h("tr", null,
                h("td", {
                    colSpan: headers.length,
                    className: "empty-row"
                }, error)
            )

            : rooms.length === 0

                ? h("tr", null,
                    h("td", {
                        colSpan: headers.length,
                        className: "empty-row"
                    }, "No rooms found.")
                )

                : rooms.map((room, index) =>

                    h("tr", {
                        key: room.roomId
                    },

                        h("td", null, index + 1),

                        h("td", null,
                            room.department?.departmentName || "-"
                        ),

                        h("td", null, room.roomCode),

                        h("td", null, room.roomName),

                        h("td", null, room.description || "-"),

                        h("td", null,

                            h("span", {
                                className: room.active
                                    ? "department-status active"
                                    : "department-status inactive"
                            }, room.active ? "Active" : "Inactive")
                        )
                    )
                );

    return h("div", {
        className: "department-page department-master"
    },

        h("div", {
            className: "department-breadcrumb"
        }, "View Pages / View Rooms"),

        h("h1", {
            className: "department-title"
        }, "View Rooms"),

        h("section", {
            className: "department-card"
        },

            h("div", {
                className: "department-card-header"
            }, "Room List"),

            h("div", {
                className: "department-table-wrapper"
            },

                h("table", {
                    className: "department-table"
                },

                    h("thead", null,

                        h("tr", null,

                            headers.map(header =>

                                h("th", {
                                    key: header
                                }, header)
                            )
                        )
                    ),

                    h("tbody", null, tableRows)
                )
            ),

            !loading && !error && h("div", {
                className: "department-table-footer"
            }, `Showing ${rooms.length} rooms`)
        )
    );
}

export default ViewRooms;