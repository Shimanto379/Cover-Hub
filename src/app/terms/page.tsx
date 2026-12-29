import React from "react";

export const metadata = {
  title: "Terms & Conditions — Cover Hub",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight text-foreground">
        Terms &amp; Conditions
      </h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-muted-foreground">
        <p>
          Cover Hub is provided free of charge for creating academic, institutional, and
          professional cover pages.
        </p>
        <p>
          Templates are general-purpose layouts and are not affiliated with or officially
          endorsed by any university, college, or government institution. Users are
          responsible for verifying their institution&apos;s specific formatting
          requirements and ensuring they have permission to use any uploaded logos.
        </p>
      </div>
    </div>
  );
}
