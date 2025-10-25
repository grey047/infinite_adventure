import React from 'react';

interface SidebarProps {
  inventory: string[];
  quest: string;
  questTitle: string;
  inventoryTitle: string;
  noQuestText: string;
  emptyInventoryText: string;
}

const Sidebar: React.FC<SidebarProps> = ({ inventory, quest, questTitle, inventoryTitle, noQuestText, emptyInventoryText }) => {
  return (
    <aside className="w-full md:w-1/3 lg:w-1/4 bg-gray-900/80 backdrop-blur-sm p-6 rounded-lg border border-gray-700 shadow-lg flex flex-col gap-8">
      <div>
        <h2 className="text-2xl font-fantasy text-yellow-400 border-b-2 border-yellow-500/30 pb-2 mb-4">{questTitle}</h2>
        <p className="text-gray-300 text-lg leading-relaxed">{quest || noQuestText}</p>
      </div>
      <div>
        <h2 className="text-2xl font-fantasy text-yellow-400 border-b-2 border-yellow-500/30 pb-2 mb-4">{inventoryTitle}</h2>
        {inventory.length > 0 ? (
          <ul className="list-disc list-inside space-y-2 text-gray-300 text-lg">
            {inventory.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-400 italic">{emptyInventoryText}</p>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
