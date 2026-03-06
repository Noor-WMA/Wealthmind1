import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { 
  Search,
  Plus,
  Target,
  PiggyBank,
  CreditCard,
  TrendingUp,
  BookOpen,
  Trophy,
  MoreVertical,
  Check,
  X,
  GripVertical,
  MessageSquare,
  Calendar as CalendarIcon,
  FileSpreadsheet,
  Save,
  Edit,
  Trash2,
  Calculator,
  Lightbulb,
  ArrowLeft,
  User,
  FileText,
  Briefcase
} from 'lucide-react';
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { useNavigate } from "react-router-dom";

interface Block {
  id: number;
  type: string;
  title: string;
  description: string;
  amount?: number;
  targetAmount?: number;
  dueDate?: Date | null;
  completed: boolean;
  notes?: string;
  progress?: number;
  category?: string;
  transactions?: { amount: number; description: string; date: Date }[];
}

const Index = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState("");
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [draggedBlock, setDraggedBlock] = useState<number | null>(null);
  const [showExcelView, setShowExcelView] = useState(false);
  const [editingBlock, setEditingBlock] = useState<number | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());

  const blockTypes = [
    { type: 'goal', icon: Target, color: 'bg-blue-500', title: 'Financial Goal', description: 'Set and track financial objectives' },
    { type: 'budget', icon: PiggyBank, color: 'bg-green-500', title: 'Budget Tracker', description: 'Monitor income and expenses' },
    { type: 'bill', icon: CreditCard, color: 'bg-red-500', title: 'Bill Reminder', description: 'Track upcoming bills and payments' },
    { type: 'investment', icon: TrendingUp, color: 'bg-purple-500', title: 'Investment Plan', description: 'Plan your investment strategy' },
    { type: 'learning', icon: BookOpen, color: 'bg-orange-500', title: 'Learning Module', description: 'Track financial education progress' },
    { type: 'challenge', icon: Trophy, color: 'bg-yellow-500', title: 'Savings Challenge', description: 'Gamify your savings goals' }
  ];

  const addBlock = (type: string) => {
    const newBlock: Block = {
      id: Date.now(),
      type,
      title: `New ${blockTypes.find(bt => bt.type === type)?.title}`,
      description: '',
      completed: false,
      notes: '',
      progress: 0,
      amount: 0,
      targetAmount: type === 'goal' || type === 'challenge' ? 1000 : undefined,
      transactions: []
    };
    setBlocks([...blocks, newBlock]);
  };

  const removeBlock = (id: number) => {
    setBlocks(blocks.filter(block => block.id !== id));
  };

  const toggleComplete = (id: number) => {
    setBlocks(blocks.map(block => 
      block.id === id ? { ...block, completed: !block.completed } : block
    ));
  };

  const updateBlock = (id: number, updates: Partial<Block>) => {
    setBlocks(blocks.map(block => 
      block.id === id ? { ...block, ...updates } : block
    ));
  };

  const addTransaction = (blockId: number, amount: number, description: string) => {
    const block = blocks.find(b => b.id === blockId);
    if (block) {
      const newTransaction = { amount, description, date: new Date() };
      const updatedTransactions = [...(block.transactions || []), newTransaction];
      const totalAmount = updatedTransactions.reduce((sum, t) => sum + t.amount, 0);
      
      updateBlock(blockId, { 
        transactions: updatedTransactions,
        amount: totalAmount,
        progress: block.targetAmount ? Math.min((totalAmount / block.targetAmount) * 100, 100) : 0
      });
    }
  };

  const filteredBlocks = searchTerm ? blocks.filter(block =>
    block.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    block.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (block.notes && block.notes.toLowerCase().includes(searchTerm.toLowerCase()))
  ) : blocks;

  const handleDragStart = (e: React.DragEvent, blockId: number) => {
    setDraggedBlock(blockId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (draggedBlock !== null) {
      const draggedIndex = blocks.findIndex(block => block.id === draggedBlock);
      const newBlocks = [...blocks];
      const [draggedItem] = newBlocks.splice(draggedIndex, 1);
      newBlocks.splice(targetIndex, 0, draggedItem);
      setBlocks(newBlocks);
      setDraggedBlock(null);
    }
  };

  const getDaysUntilDue = (dueDate?: Date) => {
    if (!dueDate) return null;
    const today = new Date();
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const BlockCard = ({ block, index }: { block: Block; index: number }) => {
    const blockType = blockTypes.find(bt => bt.type === block.type);
    const IconComponent = blockType?.icon || Target;
    const isEditing = editingBlock === block.id;
    const daysUntilDue = getDaysUntilDue(block.dueDate);

    return (
      <Card 
        key={block.id}
        className={cn(
          "transition-all duration-200 hover:shadow-lg cursor-move",
          block.completed && "opacity-75"
        )}
        draggable
        onDragStart={(e) => handleDragStart(e, block.id)}
        onDragOver={handleDragOver}
        onDrop={(e) => handleDrop(e, index)}
      >
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center text-white", blockType?.color)}>
                <IconComponent className="w-5 h-5" />
              </div>
              <div className="flex-1">
                {isEditing ? (
                  <Input
                    value={block.title}
                    onChange={(e) => updateBlock(block.id, { title: e.target.value })}
                    className="h-8 text-sm"
                  />
                ) : (
                  <h3 
                    className="font-semibold text-sm cursor-pointer hover:text-primary"
                    onClick={() => setEditingBlock(block.id)}
                  >
                    {block.title}
                  </h3>
                )}
                {block.dueDate && daysUntilDue !== null && (
                  <Badge 
                    variant={daysUntilDue <= 1 ? "destructive" : daysUntilDue <= 3 ? "default" : "secondary"}
                    className="text-xs mt-1"
                  >
                    {daysUntilDue === 0 ? "Due Today" : 
                     daysUntilDue === 1 ? "Due Tomorrow" : 
                     daysUntilDue < 0 ? `${Math.abs(daysUntilDue)} days overdue` :
                     `${daysUntilDue} days left`}
                  </Badge>
                )}
              </div>
              <GripVertical className="w-4 h-4 text-muted-foreground" />
            </div>
            <div className="flex items-center space-x-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setEditingBlock(isEditing ? null : block.id)}
                className="h-8 w-8 p-0"
              >
                {isEditing ? <Save className="w-3 h-3" /> : <Edit className="w-3 h-3" />}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => toggleComplete(block.id)}
                className="h-8 w-8 p-0"
              >
                {block.completed ? <X className="w-3 h-3" /> : <Check className="w-3 h-3" />}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeBlock(block.id)}
                className="h-8 w-8 p-0 text-red-500 hover:text-red-700"
              >
                <Trash2 className="w-3 h-3" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          {isEditing ? (
            <div className="space-y-3">
              <Textarea
                placeholder="Add description..."
                value={block.description}
                onChange={(e) => updateBlock(block.id, { description: e.target.value })}
                className="h-20"
              />
              <Textarea
                placeholder="Add notes (what's left to do, what's done, etc.)..."
                value={block.notes || ''}
                onChange={(e) => updateBlock(block.id, { notes: e.target.value })}
                className="h-16"
              />
              {(block.type === 'goal' || block.type === 'challenge') && (
                <Input
                  type="number"
                  placeholder="Target amount"
                  value={block.targetAmount || ''}
                  onChange={(e) => updateBlock(block.id, { targetAmount: parseFloat(e.target.value) || 0 })}
                />
              )}
              {block.type === 'bill' && (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="w-full justify-start text-left font-normal">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {block.dueDate ? format(block.dueDate, "PPP") : "Set due date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={block.dueDate}
                      onSelect={(date) => updateBlock(block.id, { dueDate: date })}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">{block.description}</p>
              {block.notes && (
                <div className="bg-muted p-2 rounded text-xs">
                  <strong>Notes:</strong> {block.notes}
                </div>
              )}
              
              {/* Progress for goals and challenges */}
              {(block.type === 'goal' || block.type === 'challenge') && block.targetAmount && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>${block.amount || 0}</span>
                    <span>${block.targetAmount}</span>
                  </div>
                  <Progress value={block.progress || 0} className="h-2" />
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      placeholder="Amount"
                      className="h-8 text-xs"
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          const input = e.currentTarget;
                          const amount = parseFloat(input.value) || 0;
                          addTransaction(block.id, amount, 'Progress update');
                          input.value = '';
                        }
                      }}
                    />
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => {
                        const amount = 10; // Quick add $10
                        addTransaction(block.id, amount, 'Quick add');
                      }}
                    >
                      +$10
                    </Button>
                  </div>
                </div>
              )}

              {/* Budget tracker specific features */}
              {block.type === 'budget' && (
                <div className="space-y-2">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="w-full"
                    onClick={() => {
                      // AI-powered budget suggestions
                      updateBlock(block.id, { 
                        notes: 'AI Suggestion: Based on your spending, consider reducing dining out by 20% and increasing savings by $200/month.' 
                      });
                    }}
                  >
                    <Lightbulb className="w-4 h-4 mr-2" />
                    Get AI Budget Tips
                  </Button>
                </div>
              )}

              {/* Investment plan features */}
              {block.type === 'investment' && (
                <div className="space-y-2">
                  <Button 
                    size="sm" 
                    variant="outline" 
                    className="w-full"
                    onClick={() => {
                      updateBlock(block.id, { 
                        notes: 'AI Investment Plan: Consider a diversified portfolio with 70% stocks, 20% bonds, 10% alternatives based on your goals.' 
                      });
                    }}
                  >
                    <Calculator className="w-4 h-4 mr-2" />
                    Generate Investment Plan
                  </Button>
                </div>
              )}

              {/* Bill reminder notifications */}
              {block.type === 'bill' && daysUntilDue !== null && daysUntilDue <= 1 && (
                <div className="bg-red-50 border border-red-200 p-2 rounded text-xs text-red-800">
                  <strong>Reminder:</strong> This bill is due soon!
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-white border-b border-border px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/dashboard')}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Dashboard
            </Button>
            
            <div>
              <h1 className="text-2xl font-bold">Financial Builder</h1>
              <p className="text-muted-foreground">Organize your financial goals with interactive blocks</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowExcelView(!showExcelView)}
            >
              <FileSpreadsheet className="w-4 h-4 mr-2" />
              {showExcelView ? 'Card View' : 'Excel View'}
            </Button>
            <Button
              variant="default"
              size="sm"
              onClick={() => navigate('/mentor')}
            >
              <User className="w-4 h-4 mr-2" />
              Get Help
            </Button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto p-6">
        {/* Search and Quick Actions */}
        <div className="mb-6 space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Search your financial blocks..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Add Blocks</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
                {blockTypes.map((blockType) => {
                  const IconComponent = blockType.icon;
                  return (
                    <Button
                      key={blockType.type}
                      variant="outline"
                      onClick={() => addBlock(blockType.type)}
                      className="h-auto p-3 flex flex-col items-center space-y-2 hover:shadow-md transition-shadow"
                    >
                      <div className={cn("w-8 h-8 rounded-lg flex items-center justify-center text-white", blockType.color)}>
                        <IconComponent className="w-4 h-4" />
                      </div>
                      <div className="text-center">
                        <p className="text-xs font-medium">{blockType.title}</p>
                        <p className="text-xs text-muted-foreground">{blockType.description}</p>
                      </div>
                    </Button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Excel/Spreadsheet View */}
        {showExcelView && (
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center">
                <FileSpreadsheet className="w-5 h-5 mr-2" />
                Spreadsheet View
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse border border-gray-300">
                  <thead>
                    <tr className="bg-gray-50">
                      <th className="border border-gray-300 p-2 text-left">Type</th>
                      <th className="border border-gray-300 p-2 text-left">Title</th>
                      <th className="border border-gray-300 p-2 text-left">Amount</th>
                      <th className="border border-gray-300 p-2 text-left">Target</th>
                      <th className="border border-gray-300 p-2 text-left">Progress</th>
                      <th className="border border-gray-300 p-2 text-left">Due Date</th>
                      <th className="border border-gray-300 p-2 text-left">Status</th>
                      <th className="border border-gray-300 p-2 text-left">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBlocks.map((block) => (
                      <tr key={block.id} className="hover:bg-gray-50">
                        <td className="border border-gray-300 p-2">
                          <Badge variant="outline">{block.type}</Badge>
                        </td>
                        <td className="border border-gray-300 p-2">
                          <input
                            type="text"
                            value={block.title}
                            onChange={(e) => updateBlock(block.id, { title: e.target.value })}
                            className="w-full bg-transparent border-none focus:outline-none focus:ring-1 focus:ring-blue-500 rounded px-1"
                          />
                        </td>
                        <td className="border border-gray-300 p-2">
                          <input
                            type="number"
                            value={block.amount || 0}
                            onChange={(e) => updateBlock(block.id, { amount: parseFloat(e.target.value) || 0 })}
                            className="w-20 bg-transparent border-none focus:outline-none focus:ring-1 focus:ring-blue-500 rounded px-1"
                          />
                        </td>
                        <td className="border border-gray-300 p-2">
                          <input
                            type="number"
                            value={block.targetAmount || ''}
                            onChange={(e) => updateBlock(block.id, { targetAmount: parseFloat(e.target.value) || 0 })}
                            className="w-20 bg-transparent border-none focus:outline-none focus:ring-1 focus:ring-blue-500 rounded px-1"
                          />
                        </td>
                        <td className="border border-gray-300 p-2">{block.progress || 0}%</td>
                        <td className="border border-gray-300 p-2">
                          <input
                            type="date"
                            value={block.dueDate && block.dueDate instanceof Date ? format(block.dueDate, "yyyy-MM-dd") : ''}
                            onChange={(e) => updateBlock(block.id, { dueDate: e.target.value ? new Date(e.target.value) : null })}
                            className="w-full bg-transparent border-none focus:outline-none focus:ring-1 focus:ring-blue-500 rounded px-1"
                          />
                        </td>
                        <td className="border border-gray-300 p-2">
                          <Badge variant={block.completed ? "secondary" : "default"}>
                            {block.completed ? "Completed" : "Active"}
                          </Badge>
                        </td>
                        <td className="border border-gray-300 p-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => removeBlock(block.id)}
                          >
                            Delete
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Blocks Grid */}
        {!showExcelView && (
          <div>
            {filteredBlocks.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredBlocks.map((block, index) => (
                  <BlockCard key={block.id} block={block} index={index} />
                ))}
              </div>
            ) : (
              <Card className="text-center py-8">
                <CardContent>
                  <Target className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No blocks found</h3>
                  <p className="text-muted-foreground mb-4">
                    {searchTerm ? 'No blocks match your search.' : 'Start building your financial plan by adding your first block.'}
                  </p>
                  {!searchTerm && (
                    <Button onClick={() => addBlock('goal')}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Your First Block
                    </Button>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Index;