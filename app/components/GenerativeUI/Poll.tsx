'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';

interface PollProps {
  question: string;
  options: { text: string; votes: number }[];
  id: string;
}

export function Poll({ question, options, id }: PollProps) {
  const [hasVoted, setHasVoted] = useState(false);
  const [selected, setSelected] = useState<number | null>(null);
  const [pollOptions, setPollOptions] = useState(options);

  const totalVotes = pollOptions.reduce((acc, opt) => acc + opt.votes, 0) + (hasVoted ? 1 : 0);

  const handleVote = (index: number) => {
    if (hasVoted) return;
    setHasVoted(true);
    setSelected(index);
    const newOptions = [...pollOptions];
    newOptions[index].votes += 1;
    setPollOptions(newOptions);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card text-card-foreground p-5 rounded-xl border border-border shadow-sm my-4 max-w-sm w-full"
    >
      <h4 className="font-semibold text-lg mb-4">{question}</h4>
      <div className="space-y-3">
        {pollOptions.map((option, index) => {
          const percentage = totalVotes === 0 ? 0 : Math.round(((option.votes + (selected === index ? 1 : 0)) / totalVotes) * 100);
          
          return (
            <div 
              key={index}
              onClick={() => handleVote(index)}
              className={`relative overflow-hidden p-3 rounded-lg border cursor-pointer transition-all ${
                hasVoted 
                  ? selected === index ? 'border-primary ring-1 ring-primary' : 'border-border opacity-70' 
                  : 'border-border hover:border-primary hover:bg-muted'
              }`}
            >
              {hasVoted && (
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${percentage}%` }}
                  transition={{ duration: 0.5, ease: "easeOut" }}
                  className="absolute left-0 top-0 bottom-0 bg-primary/10 -z-10"
                />
              )}
              <div className="flex justify-between items-center relative z-10">
                <span className="font-medium text-sm flex items-center gap-2">
                  {selected === index && <CheckCircle2 className="w-4 h-4 text-primary" />}
                  {option.text}
                </span>
                {hasVoted && <span className="text-xs font-semibold">{percentage}%</span>}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-4 text-xs text-muted-foreground text-center">
        {hasVoted ? `Thank you for voting! (${totalVotes} total votes)` : "Click an option to vote"}
      </div>
    </motion.div>
  );
}
