import { notFound } from "next/navigation";
import { formationDetail, formationsPubliees } from "@/lib/formations-server";
import { domaineDe } from "@/components/course-visual";
import { Shell } from "@/components/ui";
import { CourseDetailClient } from "@/components/course-detail-client";

export const dynamic = "force-dynamic";

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const detail = await formationDetail(slug);
  if (!detail) notFound();
  const toutes = await formationsPubliees();
  const related = toutes
    .filter((f) => f.slug !== slug && domaineDe(f.slug) === domaineDe(slug))
    .slice(0, 3);
  return (
    <Shell>
      <CourseDetailClient
        formation={detail.formation}
        programme={detail.programme}
        related={related}
      />
    </Shell>
  );
}
