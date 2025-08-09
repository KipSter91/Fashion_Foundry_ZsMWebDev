export async function GET() {
  // TODO: calculate stats from Sanity orders
  return Response.json({
    revenueToday: 0,
    orders: 0,
    avgOrder: 0,
    topProducts: [],
  });
}
