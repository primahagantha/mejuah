import { Heading, Text } from "@react-email/components";

export function WelcomeEmail({ name }: { name: string }) {
  return (
    <div>
      <Heading>Welcome, {name}</Heading>
      <Text>Thanks for signing up.</Text>
    </div>
  );
}
