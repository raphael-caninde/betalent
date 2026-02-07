import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/core/ui/accordion';
import { Card, CardTitle } from '@/core/ui/card';

export function SettingsFaq() {
  return (
    <Card className="w-full">
      <CardTitle className="pb-8">Perguntas frequentes</CardTitle>
      <Accordion type="single" collapsible className="w-full">
        <AccordionItem value="item-1">
          <AccordionTrigger>Accordion title</AccordionTrigger>
          <AccordionContent>Aqui vai a resposta da FAQ.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="item-2">
          <AccordionTrigger>Pergunta 2</AccordionTrigger>
          <AccordionContent>Aqui vai a resposta da FAQ.</AccordionContent>
        </AccordionItem>
        <AccordionItem value="item-3">
          <AccordionTrigger>Pergunta 3</AccordionTrigger>
          <AccordionContent>Aqui vai a resposta da FAQ.</AccordionContent>
        </AccordionItem>
      </Accordion>
    </Card>
  );
}
