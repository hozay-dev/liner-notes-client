"use client";
import { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "../../context/Session";
import ProfileView from "../../components/ProfileView";
import { Loading } from "../../components/StateMessage";

export default function OtherProfilePage() {
  const { userId } = useParams<{ userId: string }>();
  const { currentUser } = useSession();
  const router = useRouter();
  const isMe = currentUser?._id === userId;
  // your own id goes to /profile where you can edit
  useEffect(() => {
    if (isMe) router.replace("/profile");
  }, [isMe, router]);
  if (isMe) return <Loading what="your profile" />;
  return <ProfileView userId={userId} />;
}
