/**
 * The two requests every card starts with. The full-screen page sends the same
 * ones before the card exists (see `prefetchWS`), so both build them here: an
 * answer is only reused for an identical request.
 */
export const savedViewRequest = (id) => ({
  type: "three_d_rooms/request",
  operation: "components",
  data: { id, include_thumbnails: true },
});
export const modelsRequest = () => ({
  type: "three_d_rooms/request",
  operation: "models",
});
