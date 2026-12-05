// Small input helpers shared by forms

// Makes only the first letter (ignoring leading spaces) uppercase: "geetha" -> "Geetha"
export const capitalizeFirstLetter = (value) =>
  typeof value === 'string'
    ? value.replace(/^(\s*)(\S)/, (match, spaces, firstChar) => spaces + firstChar.toUpperCase())
    : value;

// Keeps digits only and limits the length: digitsOnly("99655abc660011", 10) -> "9965566001"
export const digitsOnly = (value, maxLength) => {
  const digits = String(value ?? '').replace(/\D/g, '');
  return typeof maxLength === 'number' ? digits.slice(0, maxLength) : digits;
};
