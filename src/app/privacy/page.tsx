import React from "react";

export const metadata = {
  title: "Privacy Policy — Cover Hub",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-foreground">Privacy Policy</h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          Cover Hub respects your privacy. Guest cover page designs are stored locally in
          your browser (IndexedDB) and are never saved to our database unless you sign in
          and choose to import or save them.
        </p>
        <p>
          When you export a PDF as a guest, your document data is processed in memory solely
          to render the PDF and is not logged or stored on the server.
        </p>
        <p>
          Registered users&apos; saved designs and uploaded logos are protected by PostgreSQL
          Row Level Security (RLS) so only you can access your own data. You may delete
          your account and all associated data at any time from your Dashboard.
        </p>
      </div>
    </div>
  );
}
