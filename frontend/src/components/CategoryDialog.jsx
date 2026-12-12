import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
} from '@mui/material';
import { categories } from '../services/api';

const CategoryDialog = ({ open, onClose, onSuccess, mutate }) => {
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await categories.create({ name });
      onSuccess(data);
      setName('');
      mutate();
      onClose();
    } catch (error) {
      setError(error.response?.data?.name || 'Erreur lors de la création de la catégorie');
    }
  };

  return (
    <Dialog open={open} onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <DialogTitle>Nouvelle catégorie</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Nom de la catégorie"
            fullWidth
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            error={!!error}
            helperText={error}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Annuler</Button>
          <Button type="submit" variant="contained">Créer</Button>
        </DialogActions>
      </form>
    </Dialog>
  );
};

export default CategoryDialog;