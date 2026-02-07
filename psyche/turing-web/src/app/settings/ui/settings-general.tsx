import { Card, CardTitle } from '@/core/ui/card';
import { Label } from '@/core/ui/label';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/core/ui/select';

export function SettingsGeneral() {
  return (
    <Card className="w-full">
      <CardTitle className="pb-8">Geral</CardTitle>
      <div className="flex gap-4">
        <div className="flex w-full flex-col gap-2">
          <Label>Idioma</Label>
          <Select>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Selecione um idioma" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="pt-br">Português</SelectItem>
                <SelectItem value="en">Inglês</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
        <div className="flex w-full flex-col gap-2">
          <Label>Moeda</Label>
          <Select>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Selecione um idioma" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="pt-br">Real</SelectItem>
                <SelectItem value="en">Dólar</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>
    </Card>
  );
}
