import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import LoginForm from '@/components/LoginForm';
import SignInForm from '@/components/SignInForm';


export default function Home() {
  return (
    <div className="p-6 flex  gap-10">
      <LoginForm />
      <SignInForm />
    </div>
  )
}