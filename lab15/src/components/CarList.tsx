import { useState } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Snackbar from "@mui/material/Snackbar";
import Stack from "@mui/material/Stack";
import Tooltip from "@mui/material/Tooltip";
import Typography from "@mui/material/Typography";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { DataGrid, GridToolbar } from "@mui/x-data-grid";
import type { GridColDef, GridRenderCellParams } from "@mui/x-data-grid";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addCar, deleteCar, getApiError, getCars, getOwners, updateCar } from "../api/carApi";
import CarDialog from "./CarDialog";
import type { Car, CarInput, Owner, UserSession } from "../types";

type CarListProps = { user: UserSession };
type CarUpdate = { id: number; car: CarInput };

export default function CarList({ user }: CarListProps) {
  const queryClient = useQueryClient();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCar, setEditingCar] = useState<Car | null>(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");
  const isAdmin = user.role === "ADMIN";

  const carsQuery = useQuery<Car[], Error>(["cars", user.token], () => getCars(user.token));
  const ownersQuery = useQuery<Owner[], Error>(["owners", user.token], () => getOwners(user.token), {
    enabled: isAdmin,
  });
  const owners = ownersQuery.data || [];

  function refreshCars() {
    return queryClient.invalidateQueries(["cars", user.token]);
  }

  const addMutation = useMutation((car: CarInput) => addCar(user.token, car), {
    onSuccess: refreshCars,
  });
  const editMutation = useMutation(({ id, car }: CarUpdate) => updateCar(user.token, id, car), {
    onSuccess: refreshCars,
  });
  const deleteMutation = useMutation((id: number) => deleteCar(user.token, id), {
    onSuccess: refreshCars,
  });

  function startAdding() {
    setEditingCar(null);
    setDialogOpen(true);
  }

  function startEditing(car: Car) {
    setEditingCar(car);
    setDialogOpen(true);
  }

  async function saveCar(car: CarInput) {
    try {
      if (editingCar) {
        await editMutation.mutateAsync({ id: editingCar.id, car });
        setMessage("Car updated.");
      } else {
        await addMutation.mutateAsync(car);
        setMessage("Car added.");
      }
      setMessageType("success");
      setDialogOpen(false);
      setEditingCar(null);
    } catch (saveError) {
      throw new Error(getApiError(saveError));
    }
  }

  async function removeCar(car: Car) {
    if (!window.confirm(`Delete ${car.brand} ${car.model}?`)) return;
    try {
      await deleteMutation.mutateAsync(car.id);
      setMessage("Car deleted.");
      setMessageType("success");
    } catch (deleteError) {
      setMessage(getApiError(deleteError));
      setMessageType("error");
    }
  }

  const columns: GridColDef<Car>[] = [
    { field: "brand", headerName: "Brand", minWidth: 140, flex: 1 },
    { field: "model", headerName: "Model", minWidth: 140, flex: 1 },
    { field: "color", headerName: "Color", minWidth: 120, flex: 1 },
    { field: "registration_number", headerName: "Registration", minWidth: 150, flex: 1 },
    { field: "model_year", headerName: "Year", minWidth: 100, type: "number" },
    { field: "owner_name", headerName: "Owner", minWidth: 150, flex: 1 },
    {
      field: "price",
      headerName: "Price",
      minWidth: 120,
      type: "number",
      valueFormatter: (params) => `$${Number(params.value).toLocaleString()}`,
    },
    ...(isAdmin ? [{
      field: "actions",
      headerName: "Actions",
      minWidth: 160,
      sortable: false,
      filterable: false,
      disableColumnMenu: true,
      disableExport: true,
      renderCell: (params: GridRenderCellParams<Car>) => (
        <Stack direction="row" spacing={0.5}>
          <Tooltip title="Edit car">
            <IconButton aria-label="Edit car" size="small" onClick={() => startEditing(params.row)}>
              <EditIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Tooltip title="Delete car">
            <IconButton aria-label="Delete car" size="small" color="error" disabled={deleteMutation.isLoading} onClick={() => removeCar(params.row)}>
              <DeleteIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>
      ),
    } as GridColDef<Car>] : []),
  ];

  return (
    <Stack spacing={2}>
      <div className="list-heading">
        <div>
          <Typography variant="h4" component="h1">Cars</Typography>
          <Typography color="text.secondary">Search, sort, filter, and export the car records.</Typography>
        </div>
        {isAdmin && <Button variant="contained" startIcon={<AddIcon />} onClick={startAdding}>Create car</Button>}
      </div>

      {carsQuery.isError && <Alert severity="error">{getApiError(carsQuery.error)}</Alert>}
      {ownersQuery.isError && <Alert severity="error">Could not load owners: {getApiError(ownersQuery.error)}</Alert>}

      <Paper className="grid-paper">
        <DataGrid
          autoHeight
          rows={carsQuery.data || []}
          columns={columns}
          loading={carsQuery.isLoading}
          getRowId={(row) => row.id}
          disableRowSelectionOnClick
          components={{ Toolbar: GridToolbar }}
          initialState={{ pagination: { paginationModel: { pageSize: 10, page: 0 } } }}
          pageSizeOptions={[10, 25, 50]}
        />
      </Paper>

      <CarDialog
        open={dialogOpen}
        car={editingCar}
        owners={owners}
        loading={addMutation.isLoading || editMutation.isLoading}
        onClose={() => setDialogOpen(false)}
        onSave={saveCar}
      />

      <Snackbar open={Boolean(message)} autoHideDuration={3500} onClose={() => setMessage("")}>
        <Alert severity={messageType} onClose={() => setMessage("")} sx={{ width: "100%" }}>{message}</Alert>
      </Snackbar>
    </Stack>
  );
}
