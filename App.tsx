import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { Todo, Filter } from './types';
import { TrashIcon, CheckIcon } from './components/icons';

// Helper function to get initial todos from localStorage
const getInitialTodos = (): Todo[] => {
  const savedTodos = localStorage.getItem('todos');
  if (savedTodos) {
    try {
      const parsedTodos = JSON.parse(savedTodos);
      // Basic validation
      if (Array.isArray(parsedTodos)) {
        return parsedTodos;
      }
    } catch (error) {
      console.error("Error parsing todos from localStorage", error);
      return [];
    }
  }
  return [];
};

// Define FilterButton component outside of App to prevent re-creation on renders
type FilterButtonProps = {
  currentFilter: Filter;
  filterType: Filter;
  setFilter: (filter: Filter) => void;
  children: React.ReactNode;
};

const FilterButton: React.FC<FilterButtonProps> = ({ currentFilter, filterType, setFilter, children }) => {
  const isActive = currentFilter === filterType;
  return (
    <button
      onClick={() => setFilter(filterType)}
      className={`px-3 py-1 text-sm rounded-md transition-colors ${
        isActive
          ? 'text-blue-500 font-semibold'
          : 'text-gray-500 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-100'
      }`}
    >
      {children}
    </button>
  );
};

const App: React.FC = () => {
  const [todos, setTodos] = useState<Todo[]>(getInitialTodos);
  const [newTodoText, setNewTodoText] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  // Save todos to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('todos', JSON.stringify(todos));
  }, [todos]);

  const handleAddTodo = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    const trimmedText = newTodoText.trim();
    if (trimmedText) {
      setTodos(prevTodos => [
        { id: Date.now(), text: trimmedText, completed: false },
        ...prevTodos,
      ]);
      setNewTodoText('');
    }
  }, [newTodoText]);

  const handleToggleTodo = useCallback((id: number) => {
    setTodos(prevTodos =>
      prevTodos.map(todo =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  }, []);

  const handleDeleteTodo = useCallback((id: number) => {
    setTodos(prevTodos => prevTodos.filter(todo => todo.id !== id));
  }, []);

  const handleClearCompleted = useCallback(() => {
    setTodos(prevTodos => prevTodos.filter(todo => !todo.completed));
  }, []);
  
  const filteredTodos = useMemo(() => {
    switch (filter) {
      case 'active':
        return todos.filter(todo => !todo.completed);
      case 'completed':
        return todos.filter(todo => todo.completed);
      case 'all':
      default:
        return todos;
    }
  }, [todos, filter]);

  const activeTodosCount = useMemo(() => {
    return todos.filter(todo => !todo.completed).length;
  }, [todos]);
  
  return (
    <div className="min-h-screen font-sans text-gray-800 bg-gray-100 dark:bg-gray-900 dark:text-gray-200 flex items-start justify-center pt-8 sm:pt-16">
      <div className="w-full max-w-md mx-4">
        <header className="flex justify-between items-center mb-6">
          <h1 className="text-4xl font-bold tracking-widest text-gray-900 dark:text-white uppercase">
            Todo
          </h1>
        </header>

        <main>
          <form
            onSubmit={handleAddTodo}
            className="mb-4 bg-white dark:bg-gray-800 rounded-md shadow-md flex items-center px-4"
          >
            <span className="w-6 h-6 border-2 rounded-full border-gray-300 dark:border-gray-600"></span>
            <input
              type="text"
              value={newTodoText}
              onChange={e => setNewTodoText(e.target.value)}
              placeholder="Create a new todo..."
              className="w-full py-4 px-4 text-lg bg-transparent focus:outline-none"
            />
          </form>

          <div className="bg-white dark:bg-gray-800 rounded-md shadow-md">
            {todos.length > 0 ? (
              <ul>
                {filteredTodos.map((todo, index) => (
                  <li
                    key={todo.id}
                    className={`group flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 ${
                        index === 0 ? 'rounded-t-md' : ''
                    }`}
                  >
                    <div className="flex items-center">
                      <button
                        onClick={() => handleToggleTodo(todo.id)}
                        className={`w-6 h-6 rounded-full border-2 flex-shrink-0 flex items-center justify-center cursor-pointer transition-all duration-300
                          ${
                            todo.completed
                              ? 'bg-gradient-to-br from-blue-400 to-purple-500 border-transparent'
                              : 'border-gray-300 dark:border-gray-600 hover:border-blue-400'
                          }`}
                      >
                        {todo.completed && <CheckIcon className="w-3 h-3 text-white" />}
                      </button>
                      <span
                        className={`ml-4 text-lg transition-colors break-all ${
                          todo.completed
                            ? 'text-gray-400 dark:text-gray-500 line-through'
                            : 'text-gray-700 dark:text-gray-300'
                        }`}
                      >
                        {todo.text}
                      </span>
                    </div>
                    <button
                      onClick={() => handleDeleteTodo(todo.id)}
                      className="ml-4 text-gray-400 dark:text-gray-500 opacity-0 group-hover:opacity-100 transition-opacity"
                      aria-label={`Delete todo: ${todo.text}`}
                    >
                      <TrashIcon className="w-5 h-5" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
                <div className="text-center py-8 text-gray-500">
                    Your to-do list is empty.
                </div>
            )}
            <div className="flex justify-between items-center p-4 text-sm text-gray-500 dark:text-gray-400">
              <span>{activeTodosCount} item{activeTodosCount !== 1 ? 's' : ''} left</span>
              <div className="hidden sm:flex items-center space-x-2">
                <FilterButton currentFilter={filter} filterType="all" setFilter={setFilter}>All</FilterButton>
                <FilterButton currentFilter={filter} filterType="active" setFilter={setFilter}>Active</FilterButton>
                <FilterButton currentFilter={filter} filterType="completed" setFilter={setFilter}>Completed</FilterButton>
              </div>
              <button
                onClick={handleClearCompleted}
                className="hover:text-gray-800 dark:hover:text-gray-100 transition-colors"
              >
                Clear Completed
              </button>
            </div>
          </div>
           <div className="mt-4 sm:hidden bg-white dark:bg-gray-800 rounded-md shadow-md flex justify-center items-center p-4 space-x-4">
              <FilterButton currentFilter={filter} filterType="all" setFilter={setFilter}>All</FilterButton>
              <FilterButton currentFilter={filter} filterType="active" setFilter={setFilter}>Active</FilterButton>
              <FilterButton currentFilter={filter} filterType="completed" setFilter={setFilter}>Completed</FilterButton>
          </div>
        </main>

        <footer className="text-center text-gray-500 dark:text-gray-600 mt-12 text-sm">
          <p>Drag and drop to reorder list (not implemented).</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
