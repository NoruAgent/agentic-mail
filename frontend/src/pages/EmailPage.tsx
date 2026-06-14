import { useParams } from 'react-router-dom';
import EmailDetail from '@/components/EmailDetail';

export default function EmailPage() {
  const { id } = useParams<{ id: string }>();

  if (!id) {
    return <div className="text-zinc-500">Email not found</div>;
  }

  return (
    <div>
      <EmailDetail emailId={id} />
    </div>
  );
}
