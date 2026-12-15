import { InfoRow, Card, CardHeader, CardBody, Avatar } from "./primitives";

// The other person in the booking: the tenant for an owner, the owner for a tenant
export default function ContactCard({ title, person, role, accent, children }) {
  return (
    <Card delay={0.15}>
      <CardHeader title={title} icon="◉" />
      <CardBody>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 12,
            marginBottom: "1rem",
          }}
        >
          <Avatar name={person.fullName} accent={accent} />
          <div>
            <div
              style={{
                fontSize: "0.92rem",
                fontWeight: 500,
                color: "var(--d-text)",
              }}
            >
              {person.fullName}
            </div>
            <div
              style={{
                fontSize: "0.72rem",
                color: "var(--d-text3)",
                marginTop: 2,
              }}
            >
              {role}
            </div>
          </div>
        </div>
        <InfoRow label="Email" value={person.email || "—"} />
        <InfoRow label="Phone" value={person.phone || "—"} />
        {children}
      </CardBody>
    </Card>
  );
}
