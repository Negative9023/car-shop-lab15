import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import MenuItem from "@mui/material/MenuItem";
import Stack from "@mui/material/Stack";
import TextField from "@mui/material/TextField";
import type { Car, CarInput, Owner } from "../types";

type CarDialogProps = {
  open: boolean;
  car: Car | null;
  owners: Owner[];
  loading: boolean;
  onClose: () => void;
  onSave: (car: CarInput) => Promise<void>;
};

function emptyCar(ownerId = 0): CarInput {
  return {
    brand: "",
    model: "",
    color: "",
    registration_number: "",
    model_year: new Date().getFullYear(),
    price: 0,
    owner_id: ownerId,
  };
}

export default function CarDialog({ open, car, owners, loading, onClose, onSave }: CarDialogProps) {
  const [form, setForm] = useState<CarInput>(emptyCar());
  const [error, setError] = useState("");
  const defaultOwnerId = owners[0]?.ownerid ?? 0;

  useEffect(() => {
    if (!open) return;
    setError("");
    setForm(car ? {
      brand: car.brand,
      model: car.model,
      color: car.color,
      registration_number: car.registration_number,
      model_year: car.model_year,
      price: car.price,
      owner_id: car.owner_id,
    } : emptyCar(defaultOwnerId));
  }, [open, car, defaultOwnerId]);

  function handleChange(event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = event.target;
    const numericFields = ["model_year", "price", "owner_id"];
    setForm((current) => ({
      ...current,
      [name]: numericFields.includes(name) ? Number(value) : value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    try {
      await onSave(form);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save this car.");
    }
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <form onSubmit={handleSubmit}>
        <DialogTitle>{car ? "Edit car" : "Add a car"}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField required name="brand" label="Brand" value={form.brand} onChange={handleChange} />
            <TextField required name="model" label="Model" value={form.model} onChange={handleChange} />
            <TextField required name="color" label="Color" value={form.color} onChange={handleChange} />
            <TextField required name="registration_number" label="Registration number" value={form.registration_number} onChange={handleChange} />
            <TextField required name="model_year" label="Model year" type="number" inputProps={{ min: 1886 }} value={form.model_year} onChange={handleChange} />
            <TextField required name="price" label="Price" type="number" inputProps={{ min: 0 }} value={form.price} onChange={handleChange} />
            <TextField required select name="owner_id" label="Owner" value={form.owner_id} onChange={handleChange}>
              {owners.map((owner) => (
                <MenuItem key={owner.ownerid} value={owner.ownerid}>
                  {owner.firstname} {owner.lastname}
                </MenuItem>
              ))}
            </TextField>
            {!owners.length && <Alert severity="warning">Add an owner before adding a car.</Alert>}
            {error && <Alert severity="error">{error}</Alert>}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="submit" variant="contained" disabled={loading || !owners.length}>
            {loading ? "Saving..." : "Save"}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
