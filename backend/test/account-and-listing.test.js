import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import Booking from "../src/models/booking.model.js";
import { api, book, day, deletedPhotos, makeProperty, makeUser, nightly, PASSWORD, setStatus, start, stop } from "./helpers.js";

let owner, tenant;
before(async () => {
  await start();
  [owner, tenant] = [await makeUser("owner"), await makeUser()];
});
after(stop);

const photos = (count, fields = {}) => {
  const form = new FormData();
  for (const [key, value] of Object.entries(fields)) form.append(key, value);
  for (let i = 0; i < count; i += 1) form.append("images", new Blob(["x"], { type: "image/png" }), `${i}.png`);
  return form;
};

test("owners can add, remove and reorder photos", async () => {
  const home = await makeProperty(owner);
  const [a, b] = home.images.map((img) => String(img._id));
  const path = `/properties/update-property-images/${home._id}`;

  const added = await api("PATCH", path, { as: owner, body: photos(1, { keep: JSON.stringify([b]) }) });
  assert.equal(added.status, 200);
  assert.equal(added.data.images.length, 2);
  assert.equal(added.data.images[0]._id, b);
  assert.deepEqual(deletedPhotos, ["a"]);

  const keepAll = added.data.images.map((img) => img._id).reverse();
  const reordered = await api("PATCH", path, { as: owner, body: photos(0, { keep: JSON.stringify(keepAll) }) });
  assert.deepEqual(reordered.data.images.map((img) => img._id), keepAll);

  assert.equal((await api("PATCH", path, { as: owner, body: photos(0, { keep: "[]" }) })).status, 400);
  assert.equal((await api("PATCH", path, { as: owner, body: photos(0, { keep: JSON.stringify([a]) }) })).status, 400);
  assert.equal((await api("PATCH", path, { as: owner, body: photos(19) })).status, 400);
  assert.equal((await api("PATCH", path, { as: tenant, body: photos(1) })).status, 403);
});

test("a deleted listing disappears, its requests are rejected and its history stays", async () => {
  const home = await makeProperty(owner, nightly);
  const path = `/properties/delete-property/${home._id}`;
  const confirmed = await book(tenant, home, day(5), day(8));
  const pending = await book(tenant, home, day(20), day(22));
  await setStatus(owner, confirmed.data._id, "confirmed");
  await api("POST", `/users/wishlist/${home._id}`, { as: tenant });

  assert.equal((await api("DELETE", path, { as: tenant })).status, 403);
  assert.equal((await api("DELETE", path, { as: owner })).status, 409);

  await setStatus(owner, confirmed.data._id, "cancelled");
  assert.equal((await api("DELETE", path, { as: owner })).status, 200);

  assert.equal((await api("GET", `/properties/get-property/${home._id}`)).status, 404);
  assert.ok(!(await api("GET", "/properties/all-properties")).data.some((p) => p._id === String(home._id)));
  assert.ok(!(await api("GET", "/properties/my-listings", { as: owner })).data.some((p) => p._id === String(home._id)));
  assert.equal((await api("GET", "/users/current-user", { as: tenant })).data.wishlist.length, 0);
  assert.equal((await Booking.findById(pending.data._id)).status, "rejected");
  assert.equal((await api("GET", `/booking/get-booking/${pending.data._id}`, { as: tenant })).status, 200);
  assert.equal((await api("DELETE", path, { as: owner })).status, 404);
});

test("a listing cannot be deleted through the edit form, or given impossible stay rules", async () => {
  const home = await makeProperty(owner);
  const { title, description, pricing, location } = home.toJSON();
  const edit = (extra) =>
    api("PATCH", `/properties/update-property-info/${home._id}`, { as: owner, body: { title, description, pricing, location, ...extra } });
  assert.equal((await edit({ status: "deleted" })).status, 400);
  assert.equal((await edit({ availability: { minimumStay: 6, maximumStay: 3 } })).status, 400);
  assert.equal((await edit({ availability: { minimumStay: 0 } })).status, 400);
  assert.equal((await edit({ availability: { minimumStay: 3, maximumStay: 6 } })).status, 200);
});

test("users can change their photo", async () => {
  const form = new FormData();
  form.append("avatar", new Blob(["x"], { type: "image/png" }), "me.png");
  const res = await api("PATCH", "/users/avatar", { as: tenant, body: form });
  assert.equal(res.status, 200);
  assert.match(res.data.avatar, /^https:\/\/img\.test\//);
  assert.equal(res.data.password, undefined);
  assert.equal((await api("PATCH", "/users/avatar", { as: tenant, body: new FormData() })).status, 400);
});

test("sign up and login work, and nobody can sign up as an admin", async () => {
  const body = { username: "newbie", password: PASSWORD, fullName: "New User", email: "new@example.com" };
  assert.equal((await api("POST", "/users/register", { body: { ...body, role: "admin" } })).status, 400);
  assert.equal((await api("POST", "/users/register", { body })).status, 201);
  const login = await api("POST", "/users/login", { body: { username: "newbie", password: PASSWORD } });
  assert.equal(login.status, 200);
  assert.ok(login.data.accessToken);
});

// Keep last: it uses up this address's login attempts
test("repeated wrong passwords are blocked", async () => {
  const guess = () => api("POST", "/users/login", { body: { username: owner.username, password: "wrong-password" } });
  const statuses = [];
  for (let i = 0; i < 11; i += 1) statuses.push((await guess()).status);
  assert.deepEqual(statuses, [...Array(10).fill(401), 429]);
});
