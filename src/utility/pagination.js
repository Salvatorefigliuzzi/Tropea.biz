export const getPagination = (req) => {
  const defaultPage = Number(process.env.DEFAULT_PAGE) || 1;
  const defaultPageSize = Number(process.env.DEFAULT_PAGE_SIZE) || 10;
  const maxPageSize = Number(process.env.MAX_PAGE_SIZE) || 50;

  const page = req.query.page ? Number(req.query.page) : defaultPage;

  let pageSize = req.query.pageSize
    ? Number(req.query.pageSize)
    : defaultPageSize;
  if (pageSize > maxPageSize) pageSize = maxPageSize;

  return {
    page,
    pageSize,
    limit: pageSize,
    offset: (page - 1) * pageSize,
  };
};
