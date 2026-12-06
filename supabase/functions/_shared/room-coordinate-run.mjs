import { buildRoomCaption, HANAKO_ROOM_ITEMS_URL, roomMorningWindow, selectCoordinates, selectLatestRoomProduct, selectRegisteredPhoto } from "./room-coordinate-inputs.mjs";

export async function runRoomMorningDraft({
  enabled, now, start, ownerId, claim, edit, workspace, loadRoomPage,
  loadPhoto, generatePreview, storePreview,
}) {
  if (!enabled) return "disabled";
  const day = roomMorningWindow(now, start);
  if (!day || !ownerId) return "outside_window";
  if (!(await claim(ownerId, day))) return "already_exists";
  const update = (fields) => edit(ownerId, day, fields);
  const hold = async (reason, fields = {}) => {
    await update({ ...fields, status: "held", reason });
    return "held";
  };

  try {
    const saved = await workspace(ownerId);
    const personal = selectRegisteredPhoto(saved, ownerId);
    if (personal.status !== "ready") return await hold(personal.reason);
    const main = selectLatestRoomProduct(await loadRoomPage(HANAKO_ROOM_ITEMS_URL), { now });
    if (main.status !== "ready") return await hold(main.reason);
    const matches = selectCoordinates(main, saved);
    const htmlFields = {
      source_post_id: main.postId,
      products: [
        { name: main.name, productUrl: main.productUrl, roomUrl: main.roomUrl },
        ...matches.map(({ name, productUrl }) => ({ name, productUrl })),
      ],
      caption: buildRoomCaption(main, matches),
    };
    if (!matches.length) return await hold("coordinating_product_unavailable", htmlFields);
    if (!main.imageUrl) return await hold("main_product_image_unavailable", htmlFields);
    const photo = await loadPhoto(personal.path);
    if (!photo) return await hold("registered_photo_unavailable", htmlFields);
    await update(htmlFields);
    const image = await generatePreview({ photo, main, matches });
    const path = ownerId + "/room-drafts/" + day + ".jpg";
    await storePreview(path, image);
    await update({ image_path: path, status: "ready", reason: "" });
    return "ready";
  } catch {
    return await hold("room_draft_failed");
  }
}
