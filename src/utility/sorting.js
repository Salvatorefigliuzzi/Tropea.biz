export const getSorting = (req) => {
  const defaultSortBy = "id";
  const defaultSortOrder = "ASC";

  const sortBy = req.query.sortBy ? req.query.sortBy : defaultSortBy;
  const sortOrder = req.query.sortOrder
    ? req.query.sortOrder.toUpperCase()
    : defaultSortOrder;

  return {
    order: [[sortBy, sortOrder]],
  };
};
