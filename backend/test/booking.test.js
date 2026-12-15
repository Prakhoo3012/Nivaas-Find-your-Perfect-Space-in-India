import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import Booking from "../src/models/booking.model.js";
import { addMonths } from "../src/utils/dates.js";
import { api, book, day, makeProperty, makeUser, nightly, setStatus, start, stop } from "./helpers.js";

let owner, tenant, other;
before(async () => {
  await start();
  [owner, tenant, other] = [await makeUser("owner"), await makeUser(), await makeUser()];
});
after(stop);

test("the price comes from the listing, whatever the request says", async () => {
  const flat = await makeProperty(owner);
  const { status, data } = await book(tenant, flat, day(10), day(55), { totalAmount: 1, priceBreakdown: { totalAmount: 1 } });
  assert.equal(status, 201);
  assert.equal(data.status, "pending");
  // 45 days is 1.5 months: 15000 rent + 20000 deposit + 500 maintenance
  assert.equal(data.priceBreakdown.baseAmount, 15000);
  assert.equal(data.priceBreakdown.totalAmount, 35500);
});

test("nightly listings are charged per night, without monthly maintenance", async () => {
  const room = await makeProperty(owner, { pricing: { basePrice: 1000, priceType: "per_night", securityDeposit: 500, maintenanceCharges: 300 } });
  const { data } = await book(tenant, room, day(5), day(8));
  assert.equal(data.priceBreakdown.totalAmount, 3500);
});

test("impossible dates, own property and signed-out users are refused", async () => {
  const room = await makeProperty(owner, nightly);
  assert.equal((await book(tenant, room, day(5), day(5))).status, 400);
  assert.equal((await book(tenant, room, day(-3), day(2))).status, 400);
  assert.equal((await book(tenant, room, "nonsense", day(2))).status, 400);
  assert.equal((await book(owner, room, day(5), day(6))).status, 400);
  assert.equal((await book(null, room, day(5), day(6))).status, 401);
});

test("confirmed dates cannot be booked again, but the days around them can", async () => {
  const room = await makeProperty(owner, nightly);
  const first = await book(tenant, room, day(10), day(15));
  // A request alone does not hold the dates
  assert.equal((await book(other, room, day(10), day(15))).status, 201);

  assert.equal((await setStatus(owner, first.data._id, "confirmed")).status, 200);
  assert.equal((await book(other, room, day(12), day(13))).status, 409);
  assert.equal((await book(other, room, day(8), day(20))).status, 409);
  assert.equal((await book(other, room, day(15), day(18))).status, 201);
  assert.equal((await book(other, room, day(7), day(10))).status, 201);

  const { data } = await api("GET", `/properties/get-property/${room._id}`);
  assert.deepEqual(data.bookedRanges.map((r) => [r.checkIn.slice(0, 10), r.checkOut.slice(0, 10)]), [[day(10), day(15)]]);
  assert.equal(data.bookingLock, undefined);

  // Cancelling frees the dates
  assert.equal((await setStatus(tenant, first.data._id, "cancelled")).status, 200);
  assert.equal((await book(other, room, day(12), day(13))).status, 201);
});

test("only one of several requests confirmed at the same moment wins", async () => {
  const room = await makeProperty(owner, nightly);
  const requests = [];
  for (let i = 0; i < 6; i += 1) requests.push(await book(i % 2 ? tenant : other, room, day(10), day(15)));
  const results = await Promise.all(requests.map((r) => setStatus(owner, r.data._id, "confirmed")));
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 409, 409, 409, 409, 409]);
  assert.equal(await Booking.countDocuments({ property: room._id, status: "confirmed" }), 1);
});

test("a PG takes one booking per room", async () => {
  const pg = await makeProperty(owner, { ...nightly, propertyType: "pg", roomInfo: { totalRooms: 2, availableRooms: 2 } });
  const stays = [];
  for (let i = 0; i < 3; i += 1) stays.push(await book(tenant, pg, day(10), day(15)));
  assert.equal((await setStatus(owner, stays[0].data._id, "confirmed")).status, 200);
  assert.equal((await setStatus(owner, stays[1].data._id, "confirmed")).status, 200);
  assert.equal((await setStatus(owner, stays[2].data._id, "confirmed")).status, 409);
});

test("bedrooms in a flat do not count as separate rooms to let", async () => {
  const flat = await makeProperty(owner, { ...nightly, roomInfo: { totalRooms: 3, availableRooms: 3 } });
  const first = await book(tenant, flat, day(10), day(15));
  await setStatus(owner, first.data._id, "confirmed");
  assert.equal((await book(other, flat, day(10), day(15))).status, 409);
});

test("stay rules count months on monthly listings", async () => {
  const flat = await makeProperty(owner, { availability: { minimumStay: 2, maximumStay: 3, availableFrom: new Date(day(20)) } });
  const from = day(30);
  const months = (n) => addMonths(new Date(from), n).toISOString().slice(0, 10);

  assert.match((await book(tenant, flat, day(10), day(90))).message, /available from/);
  assert.match((await book(tenant, flat, from, months(1))).message, /minimum stay is 2 months/);
  assert.match((await book(tenant, flat, from, months(4))).message, /maximum stay is 3 months/);
  assert.equal((await book(tenant, flat, from, months(2))).status, 201);
  assert.equal((await book(tenant, flat, from, months(3))).status, 201);
});

test("stay rules count nights on nightly listings", async () => {
  const room = await makeProperty(owner, { ...nightly, availability: { minimumStay: 2, maximumStay: 5 } });
  assert.match((await book(tenant, room, day(5), day(6))).message, /minimum stay is 2 nights/);
  assert.match((await book(tenant, room, day(5), day(11))).message, /maximum stay is 5 nights/);
  assert.equal((await book(tenant, room, day(5), day(7))).status, 201);
});

test("adding a month never skips a short month", () => {
  const result = (from, n) => addMonths(new Date(from), n).toISOString().slice(0, 10);
  assert.equal(result("2027-01-31", 1), "2027-02-28");
  assert.equal(result("2027-12-15", 2), "2028-02-15");
});

test("payment is only possible after the owner confirms, and only by the people involved", async () => {
  const room = await makeProperty(owner, nightly);
  const { data } = await book(tenant, room, day(10), day(15));

  assert.equal((await setStatus(tenant, data._id, "payment_done")).status, 409);
  assert.equal((await setStatus(tenant, data._id, "confirmed")).status, 403);
  assert.equal((await setStatus(other, data._id, "payment_done")).status, 403);
  assert.equal((await api("GET", `/booking/get-booking/${data._id}`, { as: other })).status, 403);

  await setStatus(owner, data._id, "confirmed");
  const paid = await setStatus(tenant, data._id, "payment_done");
  assert.equal(paid.status, 200);
  assert.equal(paid.data.paymentStatus, "paid");

  // Paid stays cannot be paid twice, cancelled here, or finished before check-out
  assert.equal((await setStatus(tenant, data._id, "payment_done")).status, 409);
  assert.equal((await setStatus(tenant, data._id, "cancelled")).status, 409);
  assert.equal((await setStatus(owner, data._id, "completed")).status, 409);
});

test("only the owner can record a payment made outside the app", async () => {
  const room = await makeProperty(owner, nightly);
  const { data } = await book(tenant, room, day(10), day(15));
  await setStatus(owner, data._id, "confirmed");
  assert.equal((await setStatus(tenant, data._id, { paymentStatus: "paid" })).status, 403);
  const paid = await setStatus(owner, data._id, { paymentStatus: "paid" });
  assert.deepEqual([paid.data.status, paid.data.paymentStatus], ["payment_done", "paid"]);
});
