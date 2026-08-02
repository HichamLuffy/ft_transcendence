import Button from '@/components/common/Button';
import Card from '@/components/common/Card';


export default function Home() {
  return (
    <div className="p-6">
      <Card className="p-2">
        This is a card
        <Button>Button</Button>
      </Card>
    </div>
  )
}