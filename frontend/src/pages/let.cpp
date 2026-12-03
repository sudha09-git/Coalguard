#include <iostream>
using namespace std;
void find(int mat[][4],int n,int m){
  int sum=0;
  for(int i=0;i<=n;i++){
    for(int j=0;j<m;j++){
      if(mat[2][j])
      

int main(){
  int mat[4][4]={{7,3,2,1},
                {8,6,7,2},
              {4,5,6,7},
            {3,7,2,1}};
  int n =4,m=4;
  find(mat,n,m);
  return 0;          
}