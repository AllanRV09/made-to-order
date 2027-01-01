import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";

type ChoiceFieldProps = {
  name: string;
  label: string;
  choices: { id: string; name: string }[];
  defaultValue: string;
};

export default function ChoiceField({
  name,
  label,
  choices,
  defaultValue,
}: ChoiceFieldProps) {
  return (
    <TextField
      // MUI's Select warns if defaultValue changes, so remount it instead
      key={defaultValue}
      name={name}
      label={label}
      select
      defaultValue={defaultValue}
    >
      <MenuItem value="">Sin escoger</MenuItem>
      {choices.map((choice) => (
        <MenuItem key={choice.id} value={choice.id}>
          {choice.name}
        </MenuItem>
      ))}
    </TextField>
  );
}
