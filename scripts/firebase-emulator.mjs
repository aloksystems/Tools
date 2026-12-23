// Run only with firebase emulators:exec and the isolated demo configuration.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(new URL("../myfinance/package.json", import.meta.url));
const {initializeApp, deleteApp} = require("firebase/app");
const {getFirestore, connectFirestoreEmulator, doc, setDoc, getDocFromServer, deleteDoc} = require("firebase/firestore");
const {getStorage, connectStorageEmulator, ref, uploadBytes, getMetadata, deleteObject, listAll} = require("firebase/storage");
const projectId = "demo-elseai";
assert.equal(process.env.GCLOUD_PROJECT, projectId);
assert.equal(process.env.FIRESTORE_EMULATOR_HOST, "127.0.0.1:18080");
assert.equal(process.env.FIREBASE_STORAGE_EMULATOR_HOST, "127.0.0.1:19199");
const apps = [];
function client(uid) {
  const app = initializeApp({projectId, apiKey:"demo", storageBucket:projectId+".appspot.com"},uid || "anonymous");
  apps.push(app);
  const db = getFirestore(app), storage = getStorage(app);
  const options = uid ? {mockUserToken:{sub:uid}} : {};
  connectFirestoreEmulator(db,"127.0.0.1",18080,options);
  connectStorageEmulator(storage,"127.0.0.1",19199,options);
  return {db,storage};
}
const denied = promise => assert.rejects(promise, {code:"permission-denied"});
const forbidden = promise => assert.rejects(promise, e => ["storage/unauthorized","storage/unauthenticated"].includes(e.code));
try {
  const owner=client("owner"), other=client("other"), guest=client();
  for(const table of ["transactions","debts","debtPayments"]) {
    const record = user => doc(user.db,"users/owner/"+table+"/sample");
    await setDoc(record(owner), {amount:1});
    assert.equal((await getDocFromServer(record(owner))).data().amount,1);
    for(const user of [other, guest]) {
      await denied(getDocFromServer(record(user)));
      await denied(setDoc(record(user), {amount:2}));
      await denied(deleteDoc(record(user)));
    }
    await deleteDoc(record(owner));
  }
  await denied(setDoc(doc(owner.db,"users/owner/other/sample"),{amount:1}));
  console.log("MyFinance isolation passed");
  const picture = user => ref(user.storage,"profile_pics/owner.jpg");
  const put = (user,size=10,contentType="image/jpeg") => uploadBytes(picture(user),new Uint8Array(size),{contentType});
  await put(owner);
  await put(owner,20);
  assert.equal((await getMetadata(picture(other))).size,20);
  await forbidden(getMetadata(picture(guest)));
  await forbidden(listAll(ref(owner.storage,"profile_pics")));
  await forbidden(put(other));
  await forbidden(put(guest));
  await forbidden(put(owner,10,"text/plain"));
  await forbidden(put(owner,2097153));
  await forbidden(deleteObject(picture(other)));
  await deleteObject(picture(owner));
  console.log("Global Chat profile storage checks passed");
} finally {
  await Promise.all(apps.map(deleteApp));
}
