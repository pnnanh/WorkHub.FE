import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Accordion,
  Alert,
  Breadcrumb,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Checkbox,
  CheckboxGroup,
  DropdownButton,
  Input,
  Loader,
  MultiSelect,
  NumberInput,
  Pagination,
  Radio,
  Select,
  Spinner,
  Switch,
  Tabs,
  Textarea,
  Tooltip,
  TreeDropdown,
  UploadFile,
} from '@/shared/components/ui';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/Table';

const UiComponentsDemoPage = () => {
  const { t } = useTranslation('admin');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState(2);
  const [status, setStatus] = useState('todo');
  const [assignees, setAssignees] = useState<string[]>(['u1']);
  const [isEnabled, setIsEnabled] = useState(true);
  const [isChecked, setIsChecked] = useState(true);
  const [isRadioChecked, setIsRadioChecked] = useState(true);
  const [currentPage, setCurrentPage] = useState(2);
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedTreePath, setSelectedTreePath] = useState('');
  const [selectedFileName, setSelectedFileName] = useState('');

  const tableRows = useMemo(
    () => [
      { id: '1', name: t('uiDemo.tableRows.u1'), role: t('uiDemo.tableRows.admin'), status: t('uiDemo.tableRows.active') },
      { id: '2', name: t('uiDemo.tableRows.u2'), role: t('uiDemo.tableRows.editor'), status: t('uiDemo.tableRows.inactive') },
      { id: '3', name: t('uiDemo.tableRows.u3'), role: t('uiDemo.tableRows.member'), status: t('uiDemo.tableRows.active') },
    ],
    [t]
  );

  const treeData = useMemo(
    () => [
      {
        id: 'org',
        label: t('uiDemo.tree.org'),
        children: [
          { id: 'team-fe', label: t('uiDemo.tree.frontendTeam'), children: [{ id: 'ui', label: t('uiDemo.tree.uiComponents') }] },
          { id: 'team-be', label: t('uiDemo.tree.backendTeam') },
        ],
      },
    ],
    [t]
  );

  const selectOptions = useMemo(
    () => [
      { value: 'todo', label: t('uiDemo.statusOptions.todo') },
      { value: 'in_progress', label: t('uiDemo.statusOptions.inProgress') },
      { value: 'done', label: t('uiDemo.statusOptions.done') },
    ],
    [t]
  );

  const memberOptions = useMemo(
    () => [
      { value: 'u1', label: t('uiDemo.tableRows.u1') },
      { value: 'u2', label: t('uiDemo.tableRows.u2') },
      { value: 'u3', label: t('uiDemo.tableRows.u3') },
      { value: 'u4', label: t('uiDemo.tableRows.u4') },
    ],
    [t]
  );

  const tabs = useMemo(
    () => [
      { value: 'overview', label: t('uiDemo.tabs.overview'), content: <p className="text-sm text-(--muted-foreground)">{t('uiDemo.tabs.overviewContent')}</p> },
      { value: 'forms', label: t('uiDemo.tabs.forms'), content: <p className="text-sm text-(--muted-foreground)">{t('uiDemo.tabs.formsContent')}</p> },
      { value: 'feedback', label: t('uiDemo.tabs.feedback'), content: <p className="text-sm text-(--muted-foreground)">{t('uiDemo.tabs.feedbackContent')}</p> },
    ],
    [t]
  );

  return (
    <div className="min-h-screen bg-(--background) p-6 text-(--foreground)">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold">{t('uiDemo.title')}</h1>
          <p className="text-sm text-(--muted-foreground)">{t('uiDemo.subtitle')}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t('uiDemo.breadcrumbCardTitle')}</CardTitle>
            <CardDescription>{t('uiDemo.breadcrumbCardDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Breadcrumb
              title={t('uiDemo.breadcrumbTitle')}
              items={[
                { label: t('uiDemo.breadcrumbDashboard'), href: '/dashboard' },
                { label: t('uiDemo.breadcrumbSystem'), href: '/system/health' },
                { label: t('uiDemo.breadcrumbCurrent') },
              ]}
            />

            <div className="flex flex-wrap gap-3">
              <Button>{t('uiDemo.buttons.primary')}</Button>
              <Button variant="secondary">{t('uiDemo.buttons.secondary')}</Button>
              <Button variant="outline">{t('uiDemo.buttons.outline')}</Button>
              <Button variant="ghost">{t('uiDemo.buttons.ghost')}</Button>
              <Button variant="destructive">{t('uiDemo.buttons.destructive')}</Button>
              <Tooltip content={t('uiDemo.buttons.tooltipContent')} position="top">
                <Button variant="outline">{t('uiDemo.buttons.tooltipButton')}</Button>
              </Tooltip>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>{t('uiDemo.formsCardTitle')}</CardTitle>
              <CardDescription>{t('uiDemo.formsCardDescription')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input id="demo-name" label={t('uiDemo.taskName')} value={name} onChange={(e) => setName(e.target.value)} />
              <Textarea id="demo-desc" label={t('uiDemo.description')} value={description} onChange={(e) => setDescription(e.target.value)} />
              <NumberInput label={t('uiDemo.priority')} min={1} max={5} value={priority} onValueChange={(v) => setPriority(v)} />

              <div className="flex flex-wrap items-center gap-4">
                <Checkbox label={t('uiDemo.enableNotification')} checked={isChecked} onChange={(e) => setIsChecked(e.target.checked)} />
                <Radio name="demo-radio" label={t('uiDemo.mainOption')} checked={isRadioChecked} onChange={(e) => setIsRadioChecked(e.target.checked)} />
                <Switch label={t('uiDemo.featureFlag')} checked={isEnabled} onCheckedChange={setIsEnabled} />
              </div>

              <CheckboxGroup
                label={t('uiDemo.tagFilters')}
                options={[
                  { value: 'design', label: t('uiDemo.tags.design') },
                  { value: 'frontend', label: t('uiDemo.tags.frontend') },
                  { value: 'backend', label: t('uiDemo.tags.backend') },
                ]}
                defaultValue={['frontend']}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t('uiDemo.selectCardTitle')}</CardTitle>
              <CardDescription>{t('uiDemo.selectCardDescription')}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select
                options={selectOptions}
                value={status}
                onValueChange={(v: string | number | (string | number)[]) => setStatus(String(v))}
                placeholder={t('uiDemo.statusPlaceholder')}
              />

              <MultiSelect
                options={memberOptions}
                value={assignees}
                onChange={setAssignees}
                placeholder={t('uiDemo.assigneesPlaceholder')}
              />

              <DropdownButton
                options={[
                  { value: 'publish', label: t('uiDemo.dropdownPublish') },
                  { value: 'draft', label: t('uiDemo.dropdownDraft') },
                ]}
                defaultValue="publish"
              />

              <UploadFile
                label={t('uiDemo.attachment')}
                helperText={t('uiDemo.attachmentHelper')}
                onFileSelect={(file) => setSelectedFileName(file.name)}
              />
              {selectedFileName ? <p className="text-xs text-(--muted-foreground)">{t('uiDemo.selectedFile', { name: selectedFileName })}</p> : null}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{t('uiDemo.tabsTreeTitle')}</CardTitle>
            <CardDescription>{t('uiDemo.tabsTreeDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <Tabs tabs={tabs} value={activeTab} onChange={setActiveTab} variant="pills" />

            <Accordion
              items={[
                { id: 'a1', title: t('uiDemo.accordion.whatTitle'), content: t('uiDemo.accordion.whatContent') },
                { id: 'a2', title: t('uiDemo.accordion.whyTitle'), content: t('uiDemo.accordion.whyContent') },
              ]}
            />

            <div className="rounded-md border border-(--border) p-3">
              <TreeDropdown
                data={treeData}
                onSelectNode={(_, path) => setSelectedTreePath(path.join(' > '))}
              />
              {selectedTreePath ? <p className="mt-2 text-xs text-(--muted-foreground)">{t('uiDemo.selectedTree', { path: selectedTreePath })}</p> : null}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t('uiDemo.feedbackTitle')}</CardTitle>
            <CardDescription>{t('uiDemo.feedbackDescription')}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              <Alert variant="info" title={t('uiDemo.alerts.infoTitle')} description={t('uiDemo.alerts.infoDescription')} isCloseable={false} />
              <Alert variant="success" title={t('uiDemo.alerts.successTitle')} description={t('uiDemo.alerts.successDescription')} isCloseable={false} />
              <Alert variant="warning" title={t('uiDemo.alerts.warningTitle')} description={t('uiDemo.alerts.warningDescription')} isCloseable={false} />
              <Alert variant="error" title={t('uiDemo.alerts.errorTitle')} description={t('uiDemo.alerts.errorDescription')} isCloseable={false} />
            </div>

            <div className="flex items-center gap-4">
              <Spinner size={24} variant="primary" />
              <Loader size={24} />
              <span className="text-sm text-(--muted-foreground)">{t('uiDemo.loadingIndicators')}</span>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t('uiDemo.table.name')}</TableHead>
                  <TableHead>{t('uiDemo.table.role')}</TableHead>
                  <TableHead>{t('uiDemo.table.status')}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tableRows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.name}</TableCell>
                    <TableCell>{row.role}</TableCell>
                    <TableCell>{row.status}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            <Pagination currentPage={currentPage} totalPages={8} onPageChange={setCurrentPage} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default UiComponentsDemoPage;

